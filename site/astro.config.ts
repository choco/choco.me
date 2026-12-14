import solid from "@astrojs/solid-js";
import { defineConfig } from "astro/config";
import { design } from "./plugins/design.ts";
import { notes } from "./plugins/notes.ts";

export default defineConfig({
	site: "https://choco.me",
	outDir: "../build/site",
	integrations: [design(), solid()],
	markdown: { syntaxHighlight: false },
	security: {
		// A page loads only its own files, frames and posts nothing, and no script writes HTML. Style
		// attributes are the components' own: positions and colours set as they render.
		csp: {
			directives: [
				"default-src 'none'",
				"font-src 'self'",
				"img-src 'self'",
				"base-uri 'none'",
				"form-action 'none'",
				"require-trusted-types-for 'script'",
				"trusted-types 'none'",
			],
			styleDirective: {
				resources: [
					{ resource: "'self'", kind: "element" },
					{ resource: "'unsafe-inline'", kind: "attribute" },
				],
			},
		},
	},
	vite: {
		plugins: [notes()],
	},
});
