import { getEmDashCollection, getSeoMeta } from "emdash";
import type { ContentEntry } from "emdash";

export const siteName = "Bóinne";
export const siteDescription = "An independent field atlas of the Boyne Valley, County Meath.";
export const productionOrigin = "https://boinne.ie";
export const journalDate = new Intl.DateTimeFormat("en-IE", { dateStyle: "long", timeZone: "UTC" });

export const paths = {
	pages: "/",
	locations: "/locations/",
	eras: "/eras/",
	notes: "/notes/",
} as const;

export type Collection = keyof typeof paths;

export function entryPath(collection: Collection, slug: string) {
	if (collection === "pages" && slug === "home") return "/";
	return `${paths[collection]}${encodeURIComponent(slug)}/`;
}

export function journalTopicPath(topic: string) {
	return `/notes/?${new URLSearchParams({ topic: topic.toLocaleLowerCase("en-IE").trim() })}`;
}

export function entryMetadata(entry: Pick<ContentEntry<{ id: string; title: string; excerpt?: string | null }>, "id" | "data">, collection: Collection, origin: string, image?: string) {
	const path = entryPath(collection, entry.id);
	const homepage = collection === "pages" && entry.id === "home";
	const defaultTitle = homepage ? "Boyne Valley History: Newgrange, Knowth & Dowth" : undefined;
	const meta = getSeoMeta(entry, { siteUrl: origin, path, defaultOgImage: image, defaultTitle });
	return {
		title: meta.title,
		description: meta.description || entry.data.excerpt,
		image: meta.ogImage || image,
		canonical: meta.canonical || new URL(path, origin).href,
		robots: meta.robots,
		content: { collection, id: entry.data.id, slug: entry.id },
	};
}

export async function allEntries<C extends Collection>(collection: C) {
	const first = await getEmDashCollection(collection, { limit: 100 });
	const entries = [...first.entries];
	for (let cursor = first.nextCursor; cursor;) {
		const next = await getEmDashCollection(collection, { limit: 100, cursor });
		entries.push(...next.entries);
		cursor = next.nextCursor;
	}
	return entries;
}

export function compareTitle(a: { data: { title: string } }, b: { data: { title: string } }) {
	return a.data.title.localeCompare(b.data.title, "en-IE");
}

export function comparePosition(a: { data: { position?: number | null; title: string } }, b: { data: { position?: number | null; title: string } }) {
	return (a.data.position ?? Infinity) - (b.data.position ?? Infinity) || compareTitle(a, b);
}

export function compareChronology(a: { data: { chronology?: number | null; title: string } }, b: { data: { chronology?: number | null; title: string } }) {
	return (a.data.chronology ?? Infinity) - (b.data.chronology ?? Infinity) || compareTitle(a, b);
}

interface JournalDates {
	entry_date?: string | null;
	publishedAt?: Date | string | null;
}

export function journalEntryDate({ entry_date, publishedAt }: JournalDates) {
	if (entry_date && formatJournalDate(entry_date)) return entry_date;
	if (!publishedAt) return undefined;
	const published = new Date(publishedAt);
	return Number.isNaN(published.valueOf()) ? undefined : published.toISOString().slice(0, 10);
}

export function compareJournalDates(a: { data: JournalDates & { title: string } }, b: { data: JournalDates & { title: string } }) {
	return (journalEntryDate(b.data) || "").localeCompare(journalEntryDate(a.data) || "") || compareTitle(a, b);
}

export function formatJournalDate(value?: string | null) {
	if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
	const date = new Date(value);
	return Number.isNaN(date.valueOf()) ? undefined : journalDate.format(date);
}
