# Canadian price observations

The collector reads a reviewed list of exact manufacturer SKUs. Keepa supplies Amazon.ca direct-offer history. The Newegg Canada Marketplace API supplies a participating seller's current listing price and inventory. Both providers start disabled. Enable a provider only with existing access and permission to retain its observations and display them to the site's audience. The project's observations table is publicly readable.

## Reviewed Canadian listings

The editor and collector share [reviewed listings](../site/listings.json). Listing links are available before a provider supplies observations. Unmapped variants make zero provider requests.

| Manufacturer SKU | Amazon.ca ASIN | Newegg.ca catalog item |
| --- | --- | --- |
| `F5-6000J3040G32GX2-TZ5NR` | [B0BJNTLJ5X](https://www.amazon.ca/dp/B0BJNTLJ5X) | [N82E16820374445](https://www.newegg.ca/p/N82E16820374445) |
| `ROG-ASTRAL-RTX5080-O16G-WHITE` | [B0FKX6LPR6](https://www.amazon.ca/dp/B0FKX6LPR6) | [N82E16814126816](https://www.newegg.ca/p/N82E16814126816) |
| `ROG-ASTRAL-RTX5090-O32G-WHITE` | [B0FJQNQ8M7](https://www.amazon.ca/dp/B0FJQNQ8M7) | [N82E16814126814](https://www.newegg.ca/p/N82E16814126814) |
| `ROG-ASTRAL-RTX5080-O16G-GAMING` | [B0DQSD7YQC](https://www.amazon.ca/dp/B0DQSD7YQC) | [N82E16814126742](https://www.newegg.ca/p/N82E16814126742) |
| `ROG-ASTRAL-RTX5090-O32G-GAMING` | [B0DS2WQZ2M](https://www.amazon.ca/dp/B0DS2WQZ2M) | [N82E16814126751](https://www.newegg.ca/p/N82E16814126751) |
| `F5-6000J3038F16GX2-TZ5NR` | [B0BF8FVLSL](https://www.amazon.ca/dp/B0BF8FVLSL) | [N82E16820374427](https://www.newegg.ca/p/N82E16820374427) |
| `ROG-LOKI-1000P-SFX-L-GAMING` | [B0BHJDQJNC](https://www.amazon.ca/dp/B0BHJDQJNC) | [N82E16817320035](https://www.newegg.ca/p/N82E16817320035) |
| `100-100001084WOF` | [B0DKFMSMYK](https://www.amazon.ca/dp/B0DKFMSMYK) | [N82E16819113877](https://www.newegg.ca/p/N82E16819113877) |
| `ROG STRIX X870-I GAMING WIFI` | [B0DDZWJ1KX](https://www.amazon.ca/dp/B0DDZWJ1KX) | [N82E16813119685](https://www.newegg.ca/p/N82E16813119685) |
| `ROG-LOKI-1200T-SFX-L-GAMING` | [B0DHFVYNZC](https://www.amazon.ca/dp/B0DHFVYNZC) | [N82E16817320049](https://www.newegg.ca/p/N82E16817320049) |
| `IS-67-XT` | [B0CFPY9CKZ](https://www.amazon.ca/dp/B0CFPY9CKZ) | [338-0066-00T47](https://www.newegg.ca/p/338-0066-00T47) |
| `MZ-VAP2T0B/AM` | [B0DX2DPJZ5](https://www.amazon.ca/dp/B0DX2DPJZ5) | [N82E16820147903](https://www.newegg.ca/p/N82E16820147903) |
| `MZ-V9P2T0B/AM` | [B0BHJJ9Y77](https://www.amazon.ca/dp/B0BHJJ9Y77) | [N82E16820147861](https://www.newegg.ca/p/N82E16820147861) |
| `AM5-frame` | [B0BML41P4D](https://www.amazon.ca/dp/B0BML41P4D) | — |
| `100-100000719WOF` | [B0DVZSG8D5](https://www.amazon.ca/dp/B0DVZSG8D5) | [N82E16819113884](https://www.newegg.ca/p/N82E16819113884) |

The table mirrors the current catalog mappings in `site/listings.json`. Mappings are listing identifiers, not verified current offers; provider adapters must independently validate exact manufacturer identity and authorized seller bindings. The cooler SKU is color-sensitive; confirm the exact variant before collection. The 1200 W Loki Amazon link is shown even when its price is unverified. A missing quote is not evidence that a product is out of stock. See [dated manual references](../docs/price-references.md).

## Enable collection

The GitHub Actions workflow **Canadian price observations** runs daily at 11:23 UTC and supports **Run workflow**. It runs the offline tests first. Use GitHub repository variables for authorization switches and Actions secrets for the values below. Local runs use environment variables with the same names. An enabled provider with incomplete configuration fails before issuing requests.

| Setting | Value |
| --- | --- |
| `SUPABASE_URL` | Hosted Supabase project origin for the existing schema |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side project secret key (`sb_secret_`) or legacy service-role JWT |
| `KEEPA_AUTHORIZED` | Variable set to `true` after confirming existing API access and data-use rights |
| `KEEPA_API_KEY` | Authorized Keepa API key with available tokens |
| `NEWEGG_AUTHORIZED` | Variable set to `true` after confirming seller authority and display rights |
| `NEWEGG_SELLER_ID`, `NEWEGG_AUTHORIZATION`, `NEWEGG_SECRET_KEY` | Seller ID and the two API header values issued for that seller |
| `NEWEGG_BINDINGS_JSON` | JSON object keyed by exact catalog SKU, as described below |

For each Newegg binding, confirm the manufacturer identifier, new condition, Canadian catalog parent and seller-specific offer in the authorized seller account. Enter its `seller_id`, `seller_part` (SellerPartNumber), and `item_number` (the offer's ItemNumber) as strings. These values come from the seller account. The public product page can have several sellers with distinct offer IDs under the same catalog parent. Only bind offers verified for this account. The output links to the parent with the seller item selected. Both API responses must echo all three identifiers. Keep one seller offer per manufacturer SKU because the database key has a single Newegg observation per timestamp. The source measures this seller's offer, with stock from the default warehouse. [Newegg Canadian price query](https://developer.newegg.com/newegg_marketplace_api/item_management/get_item_price/) · [Newegg Canadian inventory query](https://developer.newegg.com/newegg_marketplace_api/item_management/get_item_inventory/)

From the repository root with Python 3.11 or later:

```sh
python3 -B -m unittest discover -s pricing -p 'test_*.py' -v
python3 -B pricing/collect.py
```

With both switches unset or `false`, the collector exits successfully before any network access. A configured run reads only the reviewed listings and writes to the configured Supabase project.

## Interpreting rows and reruns

- **Amazon.ca** uses Keepa domain 6 and series `csv[0]` (Amazon's own offer). Canada fixes the unit to CAD cents. Each price change uses the provider's original UTC minute. A positive historical price has unknown stock. A historical `-1` records a missing Amazon offer as out of stock with a null price. At the provider's last product update, explicit shippable availability plus a positive price yields in stock. Preorder, backorder and absent offers yield out of stock. Delayed or unknown availability yields unknown. The adapter checks the exact ASIN and manufacturer part number, falling back to an exact model only when the part number is absent. Gaps remain gaps. [Keepa product request](https://keepa.com/api-docs/product.html) · [Product, history and availability fields](https://keepa.com/api-docs/product-object.html)
- **Newegg.ca** queries the Canadian price and version 304 inventory endpoints. Newegg defines CAD for this platform and its documented responses can omit the currency field. An explicit conflicting currency rejects the record. Decimal selling prices convert exactly to cents. The collector omits checkout-only and below-MAP offers. An active listing with a positive quantity and price yields in stock. Zero quantity or an inactive listing yields out of stock. Missing quantity or an unavailable price on an otherwise active listing yields unknown unless zero inventory establishes out of stock. Inactive listings carry a null price. Prices exclude tax and shipping. [Newegg currency and selling price](https://developer.newegg.com/newegg_marketplace_api/datafeed_management/submit_feed/item_creation_update_feed/)
- **Timestamps** record the actual UTC retrieval time for Newegg. Each fresh lookup is a separate observation. Keepa rows use source times and replay safely on overlapping history requests.
- **Supabase** receives only `sku`, `retailer`, `price_cents`, `stock`, `observed_at` and `url`, in one atomic insert per listing with data. PostgREST targets `public.offer_observations` and ignores conflicts on its primary key `(sku, retailer, observed_at)`. The submitted count includes replays. A provider validation or transport failure reports the affected listing, continues independent work and returns a failing status. A rejected database write stops the run. Rerun after resolving the error. [PostgREST insert and conflict handling](https://docs.postgrest.org/en/stable/references/api/tables_views.html#upsert) · [Supabase server-side keys](https://supabase.com/docs/guides/getting-started/api-keys)

## Request bounds

The catalog accepts up to 32 SKUs. A run makes one cached Keepa request per mapped ASIN with a 366-day lookback, then accepts up to 2,048 change points plus one dated availability observation. Basic requests consume the existing account's tokens. Each configured Newegg binding uses two read operations. Requests are serial, with a 15-second socket timeout, a 2 MB response ceiling, redirects disabled and zero automatic retries. The workflow has a 12-minute deadline and allows one collection job at a time. Public listing pages are used for identity review only. [Keepa request costs](https://keepa.com/api-docs/plans-tokens.html)
