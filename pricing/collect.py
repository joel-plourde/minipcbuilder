"""Collect licensed Canadian offers for the reviewed FF07 catalog."""

import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from http.client import HTTPException
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener


class Error(ValueError):
    """Safe to log. Never include a credential, request URL or response body."""


class HttpFailure(Error):
    def __init__(self, status):
        self.status = status
        super().__init__(f"HTTP {status}")


def require(condition, message):
    if not condition:
        raise Error(message)


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        require(key not in result, "duplicate JSON field")
        result[key] = value
    return result


def decode(data):
    try:
        return json.loads(data, parse_float=Decimal, object_pairs_hook=unique_object)
    except (ValueError, RecursionError) as exc:
        raise Error("invalid JSON") from exc


def request(url, headers=None, body=None, *, minimal=False):
    payload = json.dumps(body).encode() if body is not None else None
    headers = {"Accept": "application/json", "Content-Type": "application/json", **(headers or {})}
    req = Request(url, data=payload, headers=headers)
    try:
        with build_opener(NoRedirect()).open(req, timeout=15) as response:
            raw = response.read(2_000_001)
            require(len(raw) <= 2_000_000, "response exceeded 2 MB")
            if minimal:
                require(response.status in (200, 201, 204) and not raw, "unexpected insert response")
                return
            return decode(raw)
    except HTTPError as exc:
        exc.close()
        raise HttpFailure(exc.code) from None
    except Error:
        raise
    except (OSError, URLError, HTTPException, ValueError):
        raise Error("transport error") from None


UTC = timezone.utc
KEEPA_EPOCH = datetime(2011, 1, 1, tzinfo=UTC)
DAYS = 366
MAX_POINTS = 2048
ITEM = r"[A-Z0-9][A-Z0-9-]{5,23}"


def catalog_from(path):
    catalog = decode(path.read_bytes())
    require(isinstance(catalog, dict) and len(catalog) <= 32, "invalid catalog size")
    seen = {"asin": set(), "newegg": set()}
    for sku, ids in catalog.items():
        require(sku and sku.strip() == sku and sku.isprintable(), "invalid manufacturer identifier")
        require(isinstance(ids, dict) and ids.keys() <= seen.keys(), "unknown catalog field")
        for field, value in ids.items():
            pattern = r"[A-Z0-9]{10}" if field == "asin" else ITEM
            require(isinstance(value, str) and re.fullmatch(pattern, value), "invalid catalog ID")
            require(value not in seen[field], "retailer ID mapped twice")
            seen[field].add(value)
    return catalog


def observation(sku, retailer, cents, stock, when, url):
    return dict(sku=sku, retailer=retailer, price_cents=cents, stock=stock,
                observed_at=when.isoformat(), url=url)


def keepa_rows(sku, asin, data, now):
    products = data.get("products") if isinstance(data, dict) and not data.get("error") else None
    require(isinstance(products, list) and len(products) == 1, "expected one Keepa product")
    p = products[0]
    require(isinstance(p, dict) and type(p.get("productType")) is int and p["productType"] == 0,
            "expected standard Keepa product")
    require(type(p.get("domainId")) is int and p["domainId"] == 6 and p.get("asin") == asin,
            "Keepa marketplace or ASIN mismatch")
    require((p.get("partNumber") or p.get("model")) == sku, "Keepa manufacturer identifier mismatch")
    require(p.get("currency", "CAD") == "CAD", "unexpected Keepa currency")
    csv = p.get("csv")
    require(isinstance(csv, list) and csv, "missing Keepa history field")
    series = csv[0]
    if series is None:
        return []
    require(isinstance(series, list) and len(series) % 2 == 0 and len(series) <= MAX_POINTS * 2,
            "invalid or oversized Amazon history")
    rows = []
    last_minute = -1
    max_minute = (now - KEEPA_EPOCH) // timedelta(minutes=1)
    for minute, price in zip(series[::2], series[1::2]):
        require(type(minute) is int and last_minute < minute <= max_minute, "invalid Keepa time")
        require(type(price) is int and (price == -1 or 0 < price <= 2_147_483_647),
                "invalid Keepa price")
        last_minute = minute
        when = KEEPA_EPOCH + timedelta(minutes=minute)
        if when >= now - timedelta(days=DAYS):
            rows.append(observation(sku, "Amazon.ca", None if price == -1 else price,
                                    "out_of_stock" if price == -1 else "unknown",
                                    when, f"https://www.amazon.ca/dp/{asin}"))
    # Only the last product update has an explicit shippability status.
    if series and p.get("availabilityAmazon") is not None and p.get("lastUpdate") is not None:
        minute, availability = p["lastUpdate"], p["availabilityAmazon"]
        require(type(minute) is int and 0 <= minute <= max_minute, "invalid Keepa update time")
        require(type(availability) is int and availability in (-1, 0, 1, 2, 3, 4),
                "invalid Keepa availability")
        when = KEEPA_EPOCH + timedelta(minutes=minute)
        if minute >= last_minute and when >= now - timedelta(days=DAYS):
            cents = series[-1] if series[-1] > 0 and availability != -1 else None
            stock = "unknown"
            if availability in (-1, 1, 3):
                stock = "out_of_stock"
            elif availability == 0 and cents is not None:
                stock = "in_stock"
            if rows and minute == last_minute:
                rows.pop()
            rows.append(observation(sku, "Amazon.ca", cents, stock, when, f"https://www.amazon.ca/dp/{asin}"))
    return rows


def amount(value):
    require(type(value) in (int, Decimal, str) and
            re.fullmatch(r"[0-9]{1,8}(?:\.[0-9]{1,2})?", str(value)), "invalid Newegg CAD amount")
    cents = int(Decimal(value) * 100)
    require(cents <= 2_147_483_647, "Newegg price exceeds integer range")
    return cents


def flag(value):
    require(type(value) in (int, str) and str(value) in ("0", "1"), "invalid Newegg status")
    return str(value) == "1"


def newegg_rows(sku, catalog_id, binding, price, inventory, now):
    for record in (price, inventory):
        require(isinstance(record, dict) and record.get("SellerID") == binding["seller_id"]
                and record.get("SellerPartNumber") == binding["seller_part"]
                and record.get("ItemNumber") == binding["item_number"], "Newegg listing mismatch")
        require(record.get("Currency", "CAD") == "CAD", "unexpected Newegg currency")
    active = flag(price.get("Active"))
    require(active == flag(inventory.get("Active")), "inconsistent Newegg activation")
    quantity = inventory.get("AvailableQuantity")
    require(quantity is None or (type(quantity) is int and quantity >= 0), "invalid Newegg quantity")
    cents = None
    stock = "unknown"
    if not active or quantity == 0:
        stock = "out_of_stock"
    if active:
        value = price.get("SellingPrice")
        if value is not None:
            cents = amount(value)
            require(cents > 0, "invalid zero selling price")
        # Do not publish a cart-only or below-MAP offer.
        if flag(price.get("CheckoutMAP")) or (cents is not None and cents < amount(price.get("MAP"))):
            return []
        if quantity and cents is not None:
            stock = "in_stock"
    url = f"https://www.newegg.ca/p/{catalog_id}?Item={binding['item_number']}"
    day = now.replace(hour=0, minute=0, second=0, microsecond=0)
    return [observation(sku, "Newegg.ca", cents, stock, day, url)]


def required(env, name):
    value = env.get(name)
    require(value and value.isascii() and value.isprintable() and value.strip() == value,
            f"missing or invalid {name}")
    return value


def authorized(env, name):
    value = env.get(name, "")
    require(value in ("", "false", "true"), f"invalid {name}")
    return value == "true"


def seller_bindings(env, catalog):
    seller = required(env, "NEWEGG_SELLER_ID")
    bindings = decode(required(env, "NEWEGG_BINDINGS_JSON"))
    require(isinstance(bindings, dict) and 0 < len(bindings) <= len(catalog), "invalid seller bindings")
    parts, items = set(), set()
    for sku, b in bindings.items():
        require("newegg" in catalog.get(sku, {}), "seller binding lacks reviewed catalog item")
        require(isinstance(b, dict) and set(b) == {"seller_id", "seller_part", "item_number"}
                and b["seller_id"] == seller, "invalid seller binding")
        part, item = b["seller_part"], b["item_number"]
        require(isinstance(part, str) and 0 < len(part) <= 128 and part.isprintable()
                and part.strip() == part, "invalid seller part")
        require(isinstance(item, str) and re.fullmatch(ITEM, item), "invalid seller item")
        require(part not in parts and item not in items, "seller listing mapped twice")
        require(all(ids.get("newegg") != item for key, ids in catalog.items() if key != sku),
                "seller item belongs to a different catalog SKU")
        parts.add(part)
        items.add(item)
    return bindings


def collect(env, catalog, send=request, clock=lambda: datetime.now(UTC)):
    amazon = authorized(env, "KEEPA_AUTHORIZED")
    newegg = authorized(env, "NEWEGG_AUTHORIZED")
    if not amazon and not newegg:
        print("Collection disabled. No authorized providers configured.")
        return 0
    base = required(env, "SUPABASE_URL").removesuffix("/")
    require(re.fullmatch(r"https://[a-z0-9-]+\.supabase\.co", base), "expected hosted Supabase project URL")
    key = required(env, "SUPABASE_SERVICE_ROLE_KEY")
    db_headers = {"apikey": key, "Content-Profile": "public",
                  "Prefer": "resolution=ignore-duplicates,return=minimal"}
    if not key.startswith("sb_secret_"):
        db_headers["Authorization"] = "Bearer " + key
    endpoint = base + "/rest/v1/offer_observations?on_conflict=sku,retailer,observed_at"
    jobs = []
    if amazon:
        token = required(env, "KEEPA_API_KEY")
        for sku, ids in catalog.items():
            if "asin" in ids:
                jobs.append(("Amazon.ca", sku, ids["asin"]))
    if newegg:
        auth = {"Authorization": required(env, "NEWEGG_AUTHORIZATION"),
                "SecretKey": required(env, "NEWEGG_SECRET_KEY")}
        for sku, binding in seller_bindings(env, catalog).items():
            jobs.append(("Newegg.ca", sku, binding))

    failed = False
    submitted = 0
    stopped = set()
    for retailer, sku, mapping in jobs:
        if retailer in stopped:
            continue
        try:
            if retailer == "Amazon.ca":
                query = urlencode(dict(key=token, domain=6, asin=mapping, history=1, days=DAYS, update=-1))
                data = send("https://api.keepa.com/product?" + query)
                rows = keepa_rows(sku, mapping, data, clock())
            else:
                root = "https://api.newegg.com/marketplace/can/contentmgmt/item/"
                query = urlencode({"sellerid": mapping["seller_id"]})
                body = {"Type": "1", "Value": mapping["seller_part"]}
                price = send(root + "price?" + query, auth, body)
                inventory = send(root + "inventory?" + query + "&version=304", auth, body)
                rows = newegg_rows(sku, catalog[sku]["newegg"], mapping, price, inventory, clock())
        except Error as exc:
            print(f"{retailer} / {sku}: {exc}", file=sys.stderr)
            if isinstance(exc, HttpFailure) and exc.status in (401, 402, 403, 429):
                stopped.add(retailer)
                print(f"Skipping remaining {retailer} requests for this run.", file=sys.stderr)
            failed = True
            continue
        if rows:
            send(endpoint, db_headers, rows, minimal=True)
            submitted += len(rows)
        else:
            print(f"{retailer} / {sku}: no publishable observations")
    print(f"Submitted {submitted} observations across {len(jobs)} listings. Duplicate keys are ignored.")
    return int(failed)


if __name__ == "__main__":
    try:
        sys.exit(collect(os.environ, catalog_from(Path(__file__).with_name("catalog.json"))))
    except Error as exc:
        sys.exit(str(exc))
