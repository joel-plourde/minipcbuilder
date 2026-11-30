# Working on MiniPCBuilder

Serve the site directory over HTTP. The editor uses native browser modules with no compilation. Use relative asset paths so a GitHub project Pages URL works. Keep exported build version 1 readable when extending the catalog.

Run `node --test tests/*.test.mjs` and the provider tests described in pricing/README.md. Check an empty build, both reference builds, both processor options, both chassis and all three Astral finishes. Run `tests/browser-review.mjs` against the built `dist` directory with Playwright. The Pages workflow requires passing browser reviews at 1440×900, 1920×1080, 390×844 and 360×800. Inspect desktop and mobile screenshots when possible; passing geometry assertions alone do not establish visual quality. Verify the deployed revision before reporting publication.

Inspect the target Supabase project's tables before migrations. Keep the singleton owner allowlist and row-level policies. Only the URL and a publishable key belong in site/config.mjs. Keep credentials, the owner's identity and private configurations outside this repository.

For a price refresh use the price collection workflow and verified exact-SKU mappings. Preserve provider timestamps, availability and currency. Source failures must never become zero-dollar offers or historical samples.


## Free manual price refresh (Codex or another agent)

- Prefer free, public, authorized sources. Do not enable a paid API or incur charges without the owner's approval. The automated provider job stays disabled until its access and data-use rights are confirmed.
- Review `site/listings.json` and the exact catalog model, color, capacity, new condition, Canadian currency, seller and availability. Check both Amazon.ca and Newegg.ca where accessible. A search snippet or stale page is not proof of a current offer; do not treat missing data as out of stock or zero dollars.
- Append dated, verifiable published quotes to `site/price-references.mjs`, keeping the original source URL, retailer, cents and date precision. Identify direct retailer versus third-party offers. Do not include marketplace premiums in direct-retailer comparisons or substitute a current date for a historical source date. Preserve earlier references. Never generate fictional samples or fill missing days.
- Update the exported `lastAgentScan` date and coverage after checking sources, explicitly marking partial scans and keeping failed lookups distinct from verified prices. Describe coverage and blocked sources in the refresh report. Use the existing Supabase collector only for authorized provider observations with original timestamps; do not pass manual archive quotes off as live provider observations.
- Run the tests, review the diff and verify the published site before declaring a deployment successful. No owner credentials or service-role keys in public commits.

## UI and documentation

- Preserve neutral charcoal hardware panels, muted slate Appearance, sage Assembly notes, lavender Estimate and amber Power distribution. Keep the dashed relationships distinct.
- At 1280px and above the workspace uses a 69/31 column split, 32px horizontal gap and balanced 64px edge spacing around the upper Appearance and lower summary groups. Preserve responsive fallback, full-width stacked insights on desktop, and identical 2D/orbit preview footprints.
- Use muted component cards with two columns in wide desktop assembly containers and one on mobile; keep component prices beside names, selectors below, six-column natural-height compact desktop specification strip with borderless hardware glyphs, and full-width one-column upgrade comparisons with muted hardware-specific accent lines and thick full-width measured GPU comparison bars, directional performance and VRAM highlights with right-aligned price differences and sourced game-specific context. Do not invent FPS gains for non-GPU components. Use the published GPU averages and qualitative impacts documented in docs/gaming-reference.md. Keep the compatibility review at the bottom of the component list, save status with the toolbar, and the parts progress indicator intact.
- Keep README lean. Update model, layout and browser regression tests and relevant documentation with feature changes. The README screenshot must come from a successful public-editor browser review, never a private saved build. The screenshot job refreshes after successful deployments when site files changed since the last capture. Use the workflow's manual refresh option if needed.

For charts, preserve original Canadian archive quotes in the source disclosure; consolidate plotted prices per retailer and exact day (or month when day is unknown). Never connect unrelated retailer series or substitute a US price. Marketplace series remain separate.

Theme settings are global public colors only. Writes require a validated private-link capability at the Edge Function; do not grant client write access. Keep UI overrides scoped to screen styles and never theme hardware SVG, 3D materials, product photos, or finish swatches.

Theme revisions are append-only snapshots of UI overrides, created atomically with each active-theme update. Restoring a revision or saving a reset must create a new revision, not mutate/delete history. History is accessible only through the validated private capability.

The active catalog has eight components including the case. The optional AM5 contact frame is retired; retain archived quotes but exclude its old selection and fees when loading v1 builds. Do not mutate saved records in place.
