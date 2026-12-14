import solid from "@astrojs/solid-js";
import { defineConfig } from "astro/config";
import { licences } from "./plugins/design.ts";
import { plugins } from "./plugins/index.ts";

export default defineConfig({
	site: "https://choco.me",
	outDir: "../build/site",
	integrations: [licences(), solid()],
	// The writing's code isn't highlighted: Shiki colours it with inline styles of its own, which
	// the policy below would have to allow.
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
		plugins: plugins(),
	},
});
