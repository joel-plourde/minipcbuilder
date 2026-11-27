# Working on MiniPCBuilder

Serve the site directory over HTTP. The editor uses native browser modules with no compilation. Use relative asset paths so a GitHub project Pages URL works. Keep exported build version 1 readable when extending the catalog.

Run `node --test tests/*.test.mjs` and the provider tests described in pricing/README.md. Check an empty build, both reference builds, all four finishes and a small viewport. Verify a deployed page and its module URLs before reporting publication.

Inspect the target Supabase project's tables before migrations. Keep the singleton owner allowlist and row-level policies. Only the URL and a publishable key belong in site/config.mjs. Keep credentials, the owner's identity and private configurations outside this repository.

For a price refresh use the price collection workflow and verified exact-SKU mappings. Preserve provider timestamps, availability and currency. Source failures must never become zero-dollar offers or historical samples.

