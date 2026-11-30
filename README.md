# Bóinne

An independent history journal about the Boyne Valley. Built on Astro 7.4.13 and EmDash 1.6.0 for Cloudflare Workers. The editorial model has Pages, Locations, Eras and Journal collections. Relationships connect places and field notes to historical eras.

## Current preview

[Open Bóinne on Cloudflare Workers](https://boinne-v2.greenberry.workers.dev). The preview database has the migrated content. To claim the CMS, open [the setup page](https://boinne-v2.greenberry.workers.dev/_emdash/admin/setup) and use the local `.env` value for `BOINNE_SETUP_PASSWORD` with username `boinne`, then register your own passkey. The preview hostname is excluded from indexing.

## Develop

Use Node.js 22.23.4 or later.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
```

Open the local site and its EmDash admin at `/_emdash/admin`. Use the native editor to preview drafts, edit annotated fields on the public page, or publish changes. The journal uses the most recent journal entry by its journal date or publication date as its lead story and builds topic filters from the entries’ Subject fields. The map, timeline and location guides also read from EmDash. Replace the bundled photographs through the Photograph field on each entry.

## Deploy to Cloudflare

Wrangler provisions D1, R2, Astro's session KV and the co-editing Durable Object from `wrangler.jsonc`. The Worker includes the native EmDash scheduled handler.

1. Authenticate Wrangler to the Cloudflare account for Bóinne.
2. Build and deploy with `npm run deploy`. The first deploy uses the Worker hostname.
3. Set a strong temporary bootstrap password with `npx wrangler secret put BOINNE_SETUP_PASSWORD`. At `/_emdash/admin`, enter `boinne` as the HTTP authentication username and use that password.
4. Finish EmDash setup with the included content and a passkey at the Worker URL. Remove the bootstrap password with `npx wrangler secret delete BOINNE_SETUP_PASSWORD` after the administrator account is ready.
5. For launch, attach `boinne.ie` to the Worker, update the Site URL in EmDash, register a passkey on the new domain using the domain move flow, and take the site out of EmDash staging. The Worker sends `noindex` on preview hosts. Check the sitemap, canonicals and live redirects before submitting `https://boinne.ie/sitemap.xml` to Search Console.

See [EmDash on Cloudflare](https://docs.emdashcms.com/deployment/cloudflare/) and [Move to a New Domain](https://docs.emdashcms.com/guides/change-domain/).

## Email

Both the CMS and the contact form send through native Cloudflare Email Service bindings.

- Enable Email Sending for `mail.boinne.ie` in the same Cloudflare account. Using the subdomain keeps the apex domain's inbound mail configuration independent.
- The CMS sends as `cms@mail.boinne.ie`. Use Settings → Email in EmDash to test it.
- The contact form sends as `cms@mail.boinne.ie` with the visitor's address as Reply-To. Set the destination with `npx wrangler secret put CONTACT_TO`. On the Workers Free plan, verify this destination in Cloudflare before sending.
- Keep the contact From address in sync with its allowed sender on the `CONTACT_EMAIL` binding if you change it.

## Maintain the CMS

Keep the installation schema and initial content in `seed/seed.json`. Updating the seed in Git does not overwrite an installed site. Use EmDash schema changes on existing environments and regenerate `emdash-env.d.ts` using `npx emdash types` against the new schema. Back up D1 and R2 before major changes.

The site uses EmDash metadata, editorial SEO settings and dynamic sitemaps. The pages sitemap maps the CMS home slug to the public root. Historical URLs remain under `/locations/`, `/eras/`, `/notes/`, and `/map/`.
