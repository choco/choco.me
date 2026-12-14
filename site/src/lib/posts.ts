import { type CollectionEntry, getCollection } from "astro:content";
import type { Post } from "../components/Writing";

// A reader's pace, in words a minute.
const PACE = 220;

/** A post as the site shows it, from its Markdown file. */
export function post(entry: CollectionEntry<"writing">): Post {
	const words = entry.body?.trim().split(/\s+/).length ?? 0;
	return {
		slug: entry.id,
		title: entry.data.title,
		date: entry.data.date.toLocaleDateString("en", {
			month: "short",
			year: "numeric",
			timeZone: "UTC",
		}),
		minutes: Math.max(1, Math.round(words / PACE)),
		flavour: entry.data.flavour,
	};
}

/** The writing's Markdown files, newest first. */
export const entries = async () =>
	(await getCollection("writing")).sort(
		(a, b) => b.data.date.getTime() - a.data.date.getTime(),
	);

/** The writing, newest first. While there's none, the home page shows the writing's empty
 *  state. */
export const posts = async () => (await entries()).map(post);
