// Writes each page, as the server build renders it, into the client build's HTML, then removes
// the server build: the site is static, and the browser hydrates what it's served.
import { readFile, rm, writeFile } from "node:fs/promises";

const site = new URL("../build/site/", import.meta.url);
const server = new URL("../build/site-render/", import.meta.url);
const { pages, render } = (await import(new URL("render.js", server).href)) as {
	pages: string[];
	render: (file: string, html: string) => Promise<string>;
};
for (const file of pages) {
	const url = new URL(file, site);
	await writeFile(url, await render(file, await readFile(url, "utf8")));
}
await rm(server, { recursive: true });
