import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import {
	defineConfig,
	type HtmlTagDescriptor,
	isCSSRequest,
	type Plugin,
	type ViteDevServer,
} from "vite";
import { design } from "./plugins/design.ts";
import { notes } from "./plugins/notes.ts";
import { LINKS } from "./src/data/links.ts";

// The stylesheets an entry loads, as the dev client's own <style> tags, in the order it would add
// them. The client takes the tags over and keeps them up to date. A stylesheet's imports aren't
// followed: they're the files Tailwind scans for classes.
async function devStyles(
	server: ViteDevServer,
	entry: string,
): Promise<HtmlTagDescriptor[]> {
	const client = server.environments.client;
	const seen = new Set<string>();
	const styles: HtmlTagDescriptor[] = [];
	const walk = async (url: string) => {
		if (seen.has(url)) return;
		seen.add(url);
		await client.transformRequest(url);
		const module = await client.moduleGraph.getModuleByUrl(url);
		if (!module?.id) throw new Error(`${url} isn't in the module graph`);
		if (isCSSRequest(url)) {
			// The text comes from the server's module graph: another copy of a CSS module in the
			// client's would have no importer to take its hot updates, and Vite would reload the page.
			const { default: css } = await server.ssrLoadModule(
				`${url}${url.includes("?") ? "&" : "?"}inline`,
			);
			if (typeof css !== "string") throw new Error(`${url} has no CSS`);
			styles.push({
				tag: "style",
				attrs: { "data-vite-dev-id": module.id },
				children: css,
				injectTo: "head",
			});
			return;
		}
		// Dependencies and virtual modules bring no stylesheets of the site's.
		for (const { id, url: imported } of module.importedModules)
			if (id && !id.includes("/node_modules/") && !id.startsWith("\0"))
				await walk(imported);
	};
	await walk(entry);
	return styles;
}

// The dev server serves each page rendered into its HTML's outlet, as the build's prerender.ts
// writes it, so hydration meets the same markup in both, and with its stylesheets inline, so it
// paints styled before its scripts run, as the build's does.
function renderInDev(): Plugin {
	return {
		name: "choco:render-in-dev",
		apply: "serve",
		transformIndexHtml: {
			order: "post",
			async handler(html, { server, path }) {
				if (!server) throw new Error("rendering a page needs the dev server");
				const { render } = await server.ssrLoadModule("/src/render.tsx");
				const entry = html.match(/<script type="module" src="(\/src\/[^"]+)"/);
				if (!entry) throw new Error(`${path} loads no entry from src/`);
				return {
					html: await render(path.slice(1), html),
					tags: await devStyles(server, entry[1]),
				};
			},
		},
	};
}

// The home page links back to the Mastodon profile, which is how Mastodon verifies the profile's
// link to choco.me.
function relMe(): Plugin {
	return {
		name: "choco:rel-me",
		transformIndexHtml: (_html, { path }) =>
			path === "/index.html"
				? [
						{
							tag: "link",
							attrs: { rel: "me", href: LINKS.mastodon },
							injectTo: "head",
						},
					]
				: [],
	};
}

export default defineConfig(({ command }) => ({
	// Absolute, since Pages serves 404.html at whatever path was missing.
	base: "/",
	plugins: [design(), notes(), tailwindcss(), react(), relMe(), renderInDev()],
	define: { BUILD_YEAR: JSON.stringify(new Date().getFullYear()) },
	css: {
		// Readable, and the same in the client and server builds, whose markup must match.
		modules: {
			generateScopedName: (name, filename) =>
				`${basename(filename).split(".")[0]}_${name}`,
		},
	},
	// A path that isn't a file is a 404, as on Pages, rather than the home page again.
	appType: "mpa",
	// The server build runs once, from outside the site's folder, so it carries its dependencies.
	ssr: command === "build" ? { noExternal: true } : {},
	build: {
		outDir: "../build/site",
		emptyOutDir: true,
		rolldownOptions: {
			input: {
				home: fileURLToPath(new URL("index.html", import.meta.url)),
				"not-found": fileURLToPath(new URL("404.html", import.meta.url)),
			},
			output: {
				assetFileNames: ({ names }) =>
					names.some((name) => name.endsWith(".woff2"))
						? "fonts/[name]-[hash][extname]"
						: "assets/[name]-[hash][extname]",
			},
		},
	},
}));
