import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { cloudflareEmail } from "@emdash-cms/cloudflare/plugins";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

const siteUrl = process.env.EMDASH_SITE_URL;
const sender = process.env.BOINNE_CMS_FROM || "cms@mail.boinne.ie";

export default defineConfig({
	site: "https://boinne.ie",
	trailingSlash: "ignore",
	output: "server",
	adapter: cloudflare(),
	integrations: [
		react(),
		emdash({
			siteUrl,
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			coEditing: true,
			plugins: [cloudflareEmail({
				binding: "EMAIL",
				from: { email: sender, name: "Bóinne CMS" },
			})],
		}),
	],
	devToolbar: { enabled: false },
});
