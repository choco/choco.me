import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { FLAVOURS } from "./lib/flavour";

/** The writing: a Markdown file a post in src/content/writing/, named for its address,
 *  /writing/<name>/. */
const writing = defineCollection({
	loader: glob({
		pattern: "*.md",
		// The tests build the site with a post of their own (playwright.config.ts).
		base: process.env.CHOCO_POSTS ?? "./src/content/writing",
	}),
	schema: z.object({
		title: z.string(),
		/** A sentence for search results and link previews. */
		description: z.string(),
		date: z.coerce.date(),
		flavour: z.enum(FLAVOURS),
	}),
});

export const collections = { writing };
