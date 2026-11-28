# Self-host MiniPCBuilder

## Public editor

Fork the repository. In Settings → Pages choose **GitHub Actions**, then run **Deploy MiniPCBuilder** on main. Only the site directory is uploaded. Replace the project links in the page, README and owner guide with your fork’s links. Set both exports in site/config.mjs to empty strings to run the public editor offline from Supabase.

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

5. Open the deployed site with `#private-builds` appended and sign in (the legacy `#owner` link still works). The link selects the login screen. Supabase checks the authenticated UUID and database allowlist on each private request. The session stays in memory until sign-out, expiry or reload. Opening the library creates the two FF07 reference records once. Opening a saved build lets you edit, view retailer history and update the same record. Exports create portable copies.

## Budget and fit

July planning estimates include separate allowances for a white GPU and silver-case shroud. Shipping and duties are a manual after-tax adjustment. The optional Québec tax percentage is a planning input from the build sheet. Retailer prices, shipping, duties and mounting orientation need confirmation at purchase. A curated component menu limits the board, GPU and cooler to the FF07 reference platform.

## Price collection

Follow the [provider setup guide](../pricing/README.md). The collector writes dated CAD observations to offer_observations. Public users can read that table. Charts filter in-stock samples by calendar month. Stock last checked over 24 hours ago appears as historical. Retailer links without verified quotes are collapsed under Other retailer links. Price history appears only in component details; the FF07 chassis links to XIKII and is excluded from Amazon/Newegg tracking.

## Verification

Run the tests in the README, check the Pages workflow, then open the site in a private browser. Confirm JSON round-trip and the locked saved-build screen. Using the publishable key alone, a read or insert against saved_builds must fail. Verify the owner can sign in through the owner link, save, reload, sign in again and reopen the record. Sign out after testing on shared devices.


## Passwordless owner bookmark

Apply the owner private-link migration in `supabase/owner-private-link.sql` to existing installations (new installations already include it in schema.sql). Deploy the `private-builds` Edge Function from `supabase/functions/private-builds/index.ts` with JWT verification disabled because it verifies a 256-bit owner capability itself. Keep the service-role key server-side. Sign in once at `#private-builds`, select **Create or rotate private link**, and bookmark the generated `#access=…` URL. Only a SHA-256 hash is retained in the owner access table. The fragment is removed on opening and the key remains in memory until sign-out or reload; open the bookmark again to regain access. Rotation revokes the previous link. Treat the bookmark like a password; it permits access to all owner builds. Never commit it or share it publicly.
