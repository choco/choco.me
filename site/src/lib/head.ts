import type { CollectionEntry } from "astro:content";
import json from "../../../design/tokens.json";
import { lead, literal, type Tokens, upright } from "./tokens";

const tokens: Tokens = json;

/** A page's title and, for a page search engines list, what a search result and a link to it show;
 *  an article's has the day it was published too. A page that isn't listed is kept out of search
 *  results. */
export interface Head {
	title: string;
	listed?: {
		description: string;
		cardTitle: string;
		cardDescription: string;
		published?: Date;
	};
}

/** The site's own pages, as their heads show them. */
export const PAGES = {
	home: {
		title: "Enrico Ghirardi",
		listed: {
			description:
				"Enrico Ghirardi is a software engineer into security, who also loves UX and UI design and illustration.",
			cardTitle: "Enrico Ghirardi",
			cardDescription:
				"Software engineer into security, who also loves UX and UI design and illustration.",
		},
	},
	notFound: { title: "Not in the box · Enrico Ghirardi" },
} satisfies Record<string, Head>;

/** A post's head, from its front matter. */
export const articleHead = ({
	title,
	description,
	date,
}: CollectionEntry<"writing">["data"]): Head => ({
	title: `${title} · Enrico Ghirardi`,
	listed: {
		description,
		cardTitle: title,
		cardDescription: description,
		published: date,
	},
});

/** What the social card, public/og.png, shows. */
export const CARD_ALT =
	"Hi, I'm Enrico: the hello beside a box of pralines with one left, and a chocolate bar who ate the rest";

// The design system's faces, as the build serves them.
const served = import.meta.glob<string>("../../../design/fonts/*.woff2", {
	query: "?url",
	import: "default",
	eager: true,
});

/** The ground's colour in each theme, for the browser's chrome. */
export const grounds = (["light", "dark"] as const).map((theme) => ({
	theme,
	color: literal(tokens, "ground", theme),
}));

/** The first screen's faces, the headline's and the text's, for the page to preload. */
export const firstFaces = (["display", "text"] as const).map((key) => {
	const stack = tokens.type.families[key];
	if (!stack) throw new Error(`design/tokens.json has no ${key} family`);
	const font = upright(tokens.type.fonts, lead(stack));
	if (!font) throw new Error(`design/tokens.json has no ${key} face`);
	const url = served[`../../../design/${font.file}`];
	if (!url) throw new Error(`design/ has no ${font.file}`);
	return url;
});
