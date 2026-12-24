import solid from "@astrojs/solid-js";
import { defineConfig } from "astro/config";
import { licences } from "./plugins/design.ts";
import { plugins } from "./plugins/index.ts";

export default defineConfig({
	site: "https://choco.me",
	outDir: "../build/site",
	integrations: [licences(), solid()],
	markdown: {
		// Shiki colours each word with a style attribute, which the policy below allows, though Astro
		// warns at every build that it doesn't. Both themes read at 4.5:1 or more on `surface`.
		shikiConfig: {
			themes: { light: "github-light-default", dark: "catppuccin-mocha" },
			defaultColor: "light-dark()",
			transformers: [
				{
					// The block's own colours are the site's (Article.module.css).
					pre(node) {
						delete node.properties.style;
					},
				},
			],
		},
	},
	security: {
		// A page loads only its own files, frames and posts nothing, and no script writes HTML. Style
		// attributes are the components' own, positions and colours set as they render, and Shiki's.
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
