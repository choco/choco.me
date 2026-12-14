import solid from "@astrojs/solid-js";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { design } from "./plugins/design.ts";
import { notes } from "./plugins/notes.ts";

export default defineConfig({
	site: "https://choco.me",
	outDir: "../build/site",
	integrations: [design(), solid()],
	vite: {
		plugins: [notes(), tailwindcss()],
	},
});
