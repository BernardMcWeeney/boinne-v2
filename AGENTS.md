# Bóinne

Bóinne follows the standard EmDash structure for a server-rendered Astro site on Cloudflare Workers. Use the project skills under `.agents/skills/` and check the live EmDash documentation when changing a CMS API or schema feature.

## Commands

- `npm ci` installs the pinned versions in the lockfile.
- `npm run dev` runs Astro and the local Worker bindings. The admin is at `/_emdash/admin`.
- `npm run typecheck` and `npm run build` verify the project.
- `npm run cf:types` updates the generated Worker bindings when changing Wrangler configuration.

## Project structure

- `astro.config.mjs` registers EmDash, React for the admin, and the Cloudflare adapter.
- `src/live.config.ts` registers the EmDash content loader.
- `src/worker.ts` uses EmDash's Cloudflare Worker entry point, including scheduled maintenance and co-editing.
- `seed/seed.json` holds the initial CMS schema, navigation and migrated editorial content.
- `emdash-env.d.ts` contains generated collection and reference types. Regenerate against the intended schema through EmDash.
- `src/pages/` renders the published site with EmDash queries. Use `getEmDashEntry()`, `getEmDashCollection()`, `PortableText` and the `edit` annotations. Keep CMS pages server-rendered.
- `src/layouts/Base.astro` owns public metadata and the EmDash head and body integration.

Public paths retain the original trailing slash. The home entry is rendered at `/` and reached from its CMS preview URL through a query-preserving redirect. The seed is an installation snapshot. Use the editor for live content and apply reviewed schema changes through EmDash's schema tools.
