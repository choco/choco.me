import type { ComponentType } from "react";
import { prerender } from "react-dom/static";
import { App } from "./App";
import { NotFound } from "./NotFound";

const PAGES: Record<string, ComponentType> = {
	"index.html": App,
	"404.html": NotFound,
};

/** The site's pages, by their HTML file. */
export const pages = Object.keys(PAGES);

/** A page's HTML with the page rendered into its outlet: prerender.ts writes it at build time, and
 *  the dev server on every request. */
export async function render(file: string, html: string): Promise<string> {
	const Page = PAGES[file];
	if (!Page) throw new Error(`${file} isn't a page`);
	if (!html.includes("<!--app-->"))
		throw new Error(`${file} has no <!--app--> outlet`);
	const { prelude } = await prerender(<Page />);
	const markup = await new Response(prelude).text();
	// A function, so `$&` and the like in the markup are left as they are.
	return html.replace("<!--app-->", () => markup);
}
