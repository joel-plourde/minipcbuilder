"""Offline contract tests. Fixtures never reach a retailer or database."""

import contextlib
import io
import json
import tempfile
import unittest
from datetime import datetime, timedelta
from decimal import Decimal
from pathlib import Path
from unittest.mock import Mock, patch
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlsplit

import collect as c


CATALOG = c.catalog_from(Path(__file__).resolve().parents[1] / "site/listings.json")
SKU = "MZ-V9P2T0B/AM"
ASIN = CATALOG[SKU]["asin"]
ITEM = CATALOG[SKU]["newegg"]
NOW = datetime(2026, 5, 1, 12, tzinfo=c.UTC)
MINUTE = (NOW - c.KEEPA_EPOCH) // timedelta(minutes=1)
BIND = {"seller_id": "unit", "seller_part": "unit-seller-part", "item_number": ITEM}


def product(**changes):
    return {"products": [dict(dict(productType=0, domainId=6, asin=ASIN, partNumber=SKU,
                                   csv=[[MINUTE - 2, 27049, MINUTE - 1, -1]]), **changes)]}


def records():
    listing = dict(SellerID=BIND["seller_id"], SellerPartNumber=BIND["seller_part"],
                   ItemNumber=ITEM, Active="1")
    return (dict(listing, SellingPrice=Decimal("270.49"), CheckoutMAP=0, MAP=0),
            dict(listing, AvailableQuantity=2))


class KeepaTests(unittest.TestCase):
    def rows(self, **changes):
        return c.keepa_rows(SKU, ASIN, product(**changes), NOW)

    def test_series_and_canadian_identity(self):
        first, last = self.rows()
        self.assertEqual(first, dict(sku=SKU, retailer="Amazon.ca", price_cents=27049, stock="unknown",
                                     observed_at=(NOW - timedelta(minutes=2)).isoformat(),
                                     url=f"https://www.amazon.ca/dp/{ASIN}"))
        self.assertEqual((last["price_cents"], last["stock"]), (None, "out_of_stock"))
        self.assertEqual(self.rows(partNumber=None, model=SKU), [first, last])

    def test_rejects_wrong_marketplace_sku_product_and_currency(self):
        for changes in (dict(domainId=1), dict(asin="OTHER"), dict(partNumber=SKU.lower(), model=SKU),
                        dict(partNumber=None), dict(currency="USD"), dict(productType=False),
                        dict(productType=5)):
            with self.subTest(changes=changes), self.assertRaises(c.Error):
                self.rows(**changes)
        for data in ({"products": []}, {"products": [1, 2]}, {"error": "failed", **product()}):
            with self.assertRaises(c.Error):
                c.keepa_rows(SKU, ASIN, data, NOW)

    def test_rejects_invalid_or_oversized_series(self):
        for series in ([MINUTE], [True, 100], [MINUTE, False], [MINUTE, 0], [MINUTE, -2],
                       [MINUTE, 2**31], [MINUTE + 1, 100], [MINUTE, 100, MINUTE - 1, -1],
                       [MINUTE, 100] * (c.MAX_POINTS + 1)):
            with self.assertRaises(c.Error):
                self.rows(csv=[series])

    def test_no_history_or_expired_point(self):
        for csv in ([None], [[]], [[MINUTE - 367 * 1440, 100]]):
            self.assertEqual(self.rows(csv=csv), [])

    def test_availability_only_on_provider_update_time(self):
        for code, expected in ((0, "in_stock"), (1, "out_of_stock"), (2, "unknown"),
                               (3, "out_of_stock"), (4, "unknown"), (-1, "out_of_stock")):
            rows = self.rows(csv=[[MINUTE - 1, 1299]], availabilityAmazon=code, lastUpdate=MINUTE)
            self.assertEqual([r["stock"] for r in rows], ["unknown", expected])
            self.assertEqual(rows[-1]["observed_at"], NOW.isoformat())
            self.assertEqual(rows[-1]["price_cents"], None if code == -1 else 1299)
        rows = self.rows(csv=[[MINUTE, 1299]], availabilityAmazon=0, lastUpdate=MINUTE)
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["stock"], "in_stock")


class NeweggTests(unittest.TestCase):
    def rows(self, price=None, inventory=None):
        p, i = records()
        return c.newegg_rows(SKU, ITEM, BIND, p | (price or {}), i | (inventory or {}), NOW)

    def test_cad_snapshot_and_stock(self):
        row, = self.rows()
        self.assertEqual(row, dict(sku=SKU, retailer="Newegg.ca", price_cents=27049, stock="in_stock",
                                   observed_at=NOW.isoformat(),
                                   url=f"https://www.newegg.ca/p/{ITEM}?Item={ITEM}"))
        for quantity, stock in ((0, "out_of_stock"), (None, "unknown")):
            self.assertEqual(self.rows(inventory={"AvailableQuantity": quantity})[0]["stock"], stock)
        inactive, = self.rows({"Active": 0}, {"Active": 0})
        self.assertEqual((inactive["stock"], inactive["price_cents"]), ("out_of_stock", None))
        missing, = self.rows({"SellingPrice": None})
        self.assertEqual((missing["stock"], missing["price_cents"]), ("unknown", None))

    def test_two_responses_must_identify_same_authorized_listing(self):
        for key in ("Currency", "ItemNumber", "SellerPartNumber", "SellerID", "Active"):
            for field in ("price", "inventory"):
                with self.subTest(key=key, field=field), self.assertRaises(c.Error):
                    self.rows(**{field: {key: "USD" if key == "Currency" else "different"}})
        with self.assertRaises(c.Error):
            self.rows(inventory={"Active": "0"})

    def test_no_rounding_or_fallback_to_list_price(self):
        for value in ("3.001", "$3", "-1", "0", True, 2**31, "3e2"):
            with self.assertRaises(c.Error):
                self.rows({"SellingPrice": value, "MSRP": 150})
        for value in (-1, True, 2.5, "two"):
            with self.assertRaises(c.Error):
                self.rows(inventory={"AvailableQuantity": value})
        self.assertEqual(self.rows({"MAP": 1000}), [])
        self.assertEqual(self.rows({"CheckoutMAP": "1"}), [])


class CollectionTests(unittest.TestCase):
    def setUp(self):
        self.sink = io.StringIO()
        self.enterContext(contextlib.redirect_stdout(self.sink))
        self.enterContext(contextlib.redirect_stderr(self.sink))
        # In-memory markers used only by the local transport double.
        self.env = dict(KEEPA_AUTHORIZED="true", NEWEGG_AUTHORIZED="true",
                        SUPABASE_URL="https://unit.supabase.co", SUPABASE_SERVICE_ROLE_KEY="db-marker",
                        KEEPA_API_KEY="keepa-marker", NEWEGG_SELLER_ID=BIND["seller_id"],
                        NEWEGG_AUTHORIZATION="auth-marker", NEWEGG_SECRET_KEY="header-marker",
                        NEWEGG_BINDINGS_JSON=json.dumps({SKU: BIND}))
        self.catalog = {SKU: CATALOG[SKU]}
        self.calls = []
        self.stored = {}

    def send(self, url, headers=None, body=None, *, minimal=False):
        parts = urlsplit(url)
        self.calls.append(parts.hostname)
        query = parse_qs(parts.query)
        if parts.hostname == "api.keepa.com":
            self.assertIsNone(body)
            self.assertEqual(query, dict(domain=["6"], asin=[ASIN], history=["1"], update=["-1"],
                                         days=[str(c.DAYS)], key=[self.env["KEEPA_API_KEY"]]))
            return product()
        if parts.hostname == "api.newegg.com":
            self.assertEqual(query["sellerid"], [BIND["seller_id"]])
            self.assertEqual(body, {"Type": "1", "Value": BIND["seller_part"]})
            self.assertEqual(headers["SecretKey"], self.env["NEWEGG_SECRET_KEY"])
            self.assertEqual(headers["Authorization"], self.env["NEWEGG_AUTHORIZATION"])
            if parts.path == "/marketplace/can/contentmgmt/item/price":
                return records()[0]
            self.assertEqual(parts.path, "/marketplace/can/contentmgmt/item/inventory")
            self.assertEqual(query["version"], ["304"])
            return records()[1]
        self.assertEqual((parts.hostname, parts.path), ("unit.supabase.co", "/rest/v1/offer_observations"))
        self.assertTrue(minimal)
        self.assertEqual(query["on_conflict"], ["sku,retailer,observed_at"])
        self.assertEqual(headers["Prefer"], "resolution=ignore-duplicates,return=minimal")
        self.assertEqual(headers["Content-Profile"], "public")
        self.assertEqual(headers["apikey"], self.env["SUPABASE_SERVICE_ROLE_KEY"])
        if headers["apikey"].startswith("sb_secret_"):
            self.assertNotIn("Authorization", headers)
        else:
            self.assertEqual(headers["Authorization"], "Bearer " + headers["apikey"])
        for row in body:
            key = tuple(row[k] for k in ("sku", "retailer", "observed_at"))
            self.stored.setdefault(key, row)

    def test_normal_entry_point_replay_and_next_day(self):
        for hour, count in ((0, 3), (0, 3), (2, 4), (24, 5)):
            self.assertEqual(c.collect(self.env, self.catalog, self.send, lambda: NOW + timedelta(hours=hour)), 0)
            self.assertEqual(len(self.stored), count)
        self.assertNotIn("marker", self.sink.getvalue())

    def test_disabled_and_invalid_configuration(self):
        self.assertEqual(c.collect({}, self.catalog, self.send), 0)
        for name, value in (("KEEPA_AUTHORIZED", "yes"), ("NEWEGG_BINDINGS_JSON", "{}"),
                            ("KEEPA_API_KEY", ""), ("SUPABASE_URL", "https://unit.supabase.co@other.host")):
            with self.assertRaises(c.Error):
                c.collect(self.env | {name: value}, self.catalog, self.send)
        self.assertEqual(self.calls, [])

    def test_bindings_reject_wrong_sku_account_and_listing_reuse(self):
        other = "MZ-VAP2T0B/AM"
        for bindings in ({SKU.lower(): BIND}, {SKU: BIND | {"seller_id": "other"}},
                         {SKU: BIND, other: BIND}, {SKU: BIND | {"item_number": CATALOG[other]["newegg"]}}):
            with self.assertRaises(c.Error):
                c.seller_bindings(self.env | {"NEWEGG_BINDINGS_JSON": json.dumps(bindings)}, CATALOG)

    def test_provider_failure_preserves_independent_offers_and_fails_run(self):
        attempted = []
        def partial(url, *args, **kwargs):
            if url.startswith("https://api.keepa.com/"):
                attempted.append(url)
                raise c.HttpFailure(429)
            return self.send(url, *args, **kwargs)
        self.assertEqual(c.collect(self.env, CATALOG, partial, lambda: NOW), 1)
        self.assertEqual(len(attempted), 1)
        self.assertEqual([r["retailer"] for r in self.stored.values()], ["Newegg.ca"])
        self.assertNotIn("marker", self.sink.getvalue())

    def test_database_failure_can_replay_after_uncertain_commit(self):
        self.env["SUPABASE_SERVICE_ROLE_KEY"] = "sb_secret_unit-test-marker"
        def lost_ack(url, *args, **kwargs):
            result = self.send(url, *args, **kwargs)
            if kwargs.get("minimal"):
                raise c.Error("transport error")
            return result
        with self.assertRaises(c.Error):
            c.collect(self.env, self.catalog, lost_ack, lambda: NOW)
        self.assertEqual(len(self.stored), 2)
        self.assertEqual(c.collect(self.env, self.catalog, self.send, lambda: NOW), 0)
        self.assertEqual(len(self.stored), 3)

    def test_catalog_errors(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "catalog"
            for data in ('{"x":{},"x":{}}', '{"x":{"asin":"invalid"}}',
                         '{"x":{"asin":"B0DQSD7YQC"},"y":{"asin":"B0DQSD7YQC"}}'):
                path.write_text(data)
                with self.assertRaises(c.Error):
                    c.catalog_from(path)

    def test_request_bounds_and_error_redaction(self):
        url = "https://api.keepa.com/product?key=marker"
        response = io.BytesIO(b'{"SellingPrice": 13.21}')
        opener = Mock()
        with patch.object(c, "build_opener", return_value=opener):
            opener.open.return_value = response
            self.assertEqual(c.request(url)["SellingPrice"], Decimal("13.21"))
            self.assertEqual(opener.open.call_args.kwargs["timeout"], 15)
            for payload in (b"[] " * 700000, b"invalid"):
                opener.open.return_value = io.BytesIO(payload)
                with self.assertRaises(c.Error):
                    c.request(url)
            opener.open.side_effect = HTTPError(url, 403, "marker", {}, None)
            with self.assertRaisesRegex(c.Error, "^HTTP 403$"):
                c.request(url)
        self.assertIsNone(c.NoRedirect().redirect_request(None, None, 302, "", {}, url))


if __name__ == "__main__":
    unittest.main()
