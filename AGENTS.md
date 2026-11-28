# Working on MiniPCBuilder

Serve the site directory over HTTP. The editor uses native browser modules with no compilation. Use relative asset paths so a GitHub project Pages URL works. Keep exported build version 1 readable when extending the catalog.

Run `node --test tests/*.test.mjs` and the provider tests described in pricing/README.md. Check an empty build, both reference builds, all four finishes and a small viewport. Verify a deployed page and its module URLs before reporting publication.

Inspect the target Supabase project's tables before migrations. Keep the singleton owner allowlist and row-level policies. Only the URL and a publishable key belong in site/config.mjs. Keep credentials, the owner's identity and private configurations outside this repository.

For a price refresh use the price collection workflow and verified exact-SKU mappings. Preserve provider timestamps, availability and currency. Source failures must never become zero-dollar offers or historical samples.


## Free manual price refresh (Codex or another agent)

- Prefer free, public, authorized sources. Do not enable a paid API or incur charges without the owner's approval. The automated provider job stays disabled until its access and data-use rights are confirmed.
- Review `site/listings.json` and the exact catalog model, color, capacity, new condition, Canadian currency, seller and availability. Check both Amazon.ca and Newegg.ca where accessible. A search snippet or stale page is not proof of a current offer; do not treat missing data as out of stock or zero dollars.
- Append dated, verifiable published quotes to `site/price-references.mjs`, keeping the original source URL, retailer, cents and date precision. Identify direct retailer versus third-party offers. Do not include marketplace premiums in direct-retailer comparisons or substitute a current date for a historical source date. Preserve earlier references. Never generate fictional samples or fill missing days.
- Update the exported `lastAgentScan` date and coverage after checking sources, explicitly marking partial scans and keeping failed lookups distinct from verified prices. Describe coverage and blocked sources in the refresh report. Use the existing Supabase collector only for authorized provider observations with original timestamps; do not pass manual archive quotes off as live provider observations.
- Run the tests, review the diff and verify the published site before declaring a deployment successful. No owner credentials or service-role keys in public commits.
