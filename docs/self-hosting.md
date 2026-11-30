# Self-host MiniPCBuilder

## Public editor

Fork the repository. In Settings → Pages choose **GitHub Actions**, then run **Deploy MiniPCBuilder** on main. The workflow copies the site directory to `dist`, versions local asset URLs, runs required application and browser tests, and uploads only the prepared public site. Replace the project links in the page, README and owner guide with your fork’s links. Set both exports in site/config.mjs to empty strings to run the public editor offline from Supabase.

## Private library

1. Create a dedicated Supabase project and review its region and monthly cost. In SQL Editor inspect the public schema, then run supabase/schema.sql once in the new project.
2. Put the project URL and a modern publishable key in site/config.mjs. Publish the change. Keep all secret and service-role keys on the server.
3. In Authentication → URL Configuration set the Site URL to the full Pages project URL, including the trailing slash. In Authentication → Users create the owner using an email you control and a strong password. Complete email confirmation if required. Turn off new user signups once the owner is set up.
4. In SQL Editor run the following using the confirmed owner’s UUID from Authentication. Only the database administrator can assign the single owner.

```sql
insert into public.builder_owner(user_id)
select id from auth.users
where id = 'YOUR-OWNER-UUID'::uuid and email_confirmed_at is not null;
```

5. Open the deployed site with `#private-builds` appended and sign in (the legacy `#owner` link still works). The link selects the login screen. Supabase checks the authenticated UUID and database allowlist on each private request. The session stays in memory until sign-out, expiry or reload. Opening the library creates the two FF07 reference records once. Opening a saved build lets you edit its components, view retailer history and choose either **Update build** or **Save new build** in the named-save dialog. The Saved builds view also compares two saved configurations. Exports create portable copies.

## Budget and fit

The editor displays a single CAD estimate. GPU prices follow the latest recorded quote for the selected retail finish, and the 9950X3D uses its latest bundled quote. Other parts use catalog planning amounts. The silver chassis includes a fixed $75 shroud planning allowance. Shipping and duties can be set per component and are added after the optional 14.975% Québec tax estimate. Older imported combined fees remain unassigned until cleared or redistributed. Retailer prices, availability and physical fit need confirmation at purchase. Power distribution uses conservative planning allowances, not measured or worst-case consumption; the 9950X3D option does not certify cooling performance. See [sources and assumptions](attribution.md#planning-power-and-budget).

## Price collection

Follow the [provider setup guide](../pricing/README.md). The collector writes dated CAD observations to offer_observations. Public users can read that table. Charts filter valid priced samples and dated published references by the selected period, excluding out-of-stock observations. Retailer cards distinguish recorded prices from availability. Links without verified quotes generally appear under Other retailer links; the exact Amazon.ca Loki 1200 W link remains visible even without a quote. Price history appears only in component details; the FF07 chassis links to XIKII and is excluded from Amazon/Newegg tracking.

## Verification

From the repository root, use Node.js 22 and run:

```sh
node --test tests/*.test.mjs
node scripts/prepare-pages.mjs "$(git rev-parse HEAD)"
npm install --no-save --no-package-lock playwright@1.51.1
npx playwright install chromium
node tests/browser-review.mjs
python3 -B -m unittest discover -s pricing -p 'test_*.py' -v
```

On Ubuntu, Chromium may also need system dependencies (`npx playwright install --with-deps chromium`). The Pages build job pins Ubuntu 24.04 for Playwright compatibility. The required browser reviews check actual panel widths, spacing, readable insight rows, finish and CPU selection, compatibility placement, price formatting, 2D/orbit sizing and JavaScript errors. Full-page screenshots are available in the `browser-review` artifact. Only passing builds can deploy.

For the README design preview, the first successful deployment with no `docs/images/build-studio.png` publishes the public desktop screenshot (1920×1080 viewport, full page). It also refreshes after successful deployments when site files changed since the previous capture. To force a refresh, dispatch **Deploy MiniPCBuilder** on main with **Refresh README screenshot** enabled. A separate post-deployment job commits only that PNG using the repository-scoped GitHub token; the fork must allow Actions to write repository contents for that job. No private library data is captured. Review screenshots manually as well as running tests.

Check the Pages workflow, then open the site in a private browser. Confirm JSON round-trip and the locked saved-build screen. Using the publishable key alone, a read or insert against saved_builds must fail. Verify the owner can sign in through the owner link, save, reload, sign in again and reopen the record. Sign out after testing on shared devices.


## Passwordless owner bookmark

Apply the owner private-link migration in `supabase/owner-private-link.sql` to existing installations (new installations already include it in schema.sql). Deploy the `private-builds` Edge Function from `supabase/functions/private-builds/index.ts` with JWT verification disabled because it verifies a 256-bit owner capability itself. Keep the service-role key server-side. Sign in once at `#private-builds`, select **Create or rotate private link**, and bookmark the generated `#access=…` URL. Only a SHA-256 hash is retained in the owner access table. The fragment is removed on opening and the key remains in memory until sign-out or reload; open the bookmark again to regain access. Rotation revokes the previous link. Treat the bookmark like a password; it permits access to all owner builds. Never commit it or share it publicly.

## Global theme settings

On existing installations apply `supabase/site-theme.sql` once and redeploy the existing `private-builds` Edge Function. New installations include the table in `schema.sql`. The singleton `site_theme` row contains only allowlisted hexadecimal UI color overrides; public users can read it, but cannot write it directly. The gear beside Saved builds appears only after a valid private-link capability is accepted. Changes preview immediately; **Save theme** updates the shared site, **Cancel** restores saved colors, and **Reset to defaults** previews the original appearance until saved. The PC artwork, product imagery, selected physical finishes and chart retailer colors are not themed. Use a private browser to check the published palette and confirm that the settings gear is absent for visitors. Do not publish private link keys in documentation or screenshots.

### Theme revision history

For existing installations, apply `supabase/site-theme-revisions.sql` after `site-theme.sql` and redeploy `private-builds`. Fresh installations use `schema.sql`. The migration captures the current theme as revision 1 using its original saved timestamp; earlier overwritten themes cannot be recovered. Each subsequent save, reset or restored version is logged atomically via a database trigger. The private-link admin can preview a numbered revision with its saved date/time, then save it as a new revision. Public users only read the active theme; neither anonymous nor authenticated clients can read or mutate the history. Historical snapshots contain UI overrides, not hardware artwork or frozen copies of future source code.

The optional aftermarket AM5 contact frame is retired. The IS-67-XT supports AM5 with its included mounting hardware and stock motherboard backplate. Older version 1 builds remain readable; the retired frame and its fees are omitted when opening/importing them. Stored builds are not rewritten unless explicitly saved. Archived frame quotes are retained.
