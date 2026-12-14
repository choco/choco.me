import { rm } from "node:fs/promises";
import { basename } from "node:path";
import solid from "@astrojs/solid-js";
import tailwindcss from "@tailwindcss/vite";
import type { AstroIntegration } from "astro";
import { defineConfig } from "astro/config";
import type { Plugin } from "vite";
import { design } from "./plugins/design.ts";
import { notes } from "./plugins/notes.ts";

// The Solid integration has the client build write .vite/manifest.json, for islands' lazy
// stylesheets, and Astro removes only the manifests it asked for itself, so it would ship with the
// site.
const dropViteManifest: AstroIntegration = {
	name: "choco:drop-vite-manifest",
	hooks: {
		"astro:build:done": ({ dir }) =>
			rm(new URL(".vite/", dir), { recursive: true, force: true }),
	},
};

// In dev, reloads the page when a module only the server renders changes, as every component
// is. Solid's plugin leaves the reload to the browser whenever the client's module graph has the
// file, and Tailwind puts every source file it scans there, as a file the stylesheet depends on,
// though no module of the browser's is behind it.
const reloadServerChanges: Plugin = {
	name: "choco:reload-server-changes",
	apply: "serve",
	// Ahead of Solid's plugin, which answers the server's update with no modules.
	enforce: "pre",
	hotUpdate({ file, modules, server }) {
		if (this.environment.name !== "ssr" || modules.length === 0) return;
		const client = server.environments.client;
		const loaded = client.moduleGraph.getModulesByFile(file) ?? [];
		if (![...loaded].some((module) => module.id !== null))
			client.hot.send({ type: "full-reload" });
	},
};

export default defineConfig({
	site: "https://choco.me",
	outDir: "../build/site",
	integrations: [design(), solid(), dropViteManifest],
	vite: {
		plugins: [notes(), tailwindcss(), reloadServerChanges],
		css: {
			// Readable: the component's file and the class's name in it.
			modules: {
				generateScopedName: (name, filename) =>
					`${basename(filename).split(".")[0]}_${name}`,
			},
		},
	},
});
