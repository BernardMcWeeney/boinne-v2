import type { APIRoute } from "astro";
import { getContentSeo } from "emdash";
import { allEntries, entryPath, productionOrigin } from "../utils/site";

function xml(text: string) {
	return text.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[character] || character);
}

export const GET: APIRoute = async ({ site }) => {
	const origin = site?.origin ?? productionOrigin;
	const entries = await allEntries("pages");
	const urls = entries.flatMap((entry) => {
		const seo = getContentSeo(entry);
		if (seo?.noIndex) return [];
		const location = new URL(entryPath("pages", entry.id), origin).href;
		if (seo?.canonical && new URL(seo.canonical, origin).href !== location) return [];
		return [`<url><loc>${xml(location)}</loc></url>`];
	});
	return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`, {
		headers: { "Content-Type": "application/xml; charset=utf-8" },
	});
};
