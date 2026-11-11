// Builds the design system's components from the site's, into design/components/: bundle.js, the
// components its previews mount, as `window.Choco` (src/bundle.tsx); bundle.css, the site's own
// stylesheet with its faces inline, so a preview draws exactly as the site does; and lib/, the
// React they run on, the site's version. The design system loads lib/ before bundle.js.
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { build, type Plugin, type PluginOption } from "vite";
import { design } from "./plugins/design.ts";
import { notes } from "./plugins/notes.ts";
import config from "./vite.config.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const out = new URL("../build/design/", import.meta.url);
// Where React's two entries are written: inside node_modules, so they find React.
const entries = new URL("node_modules/.tmp/bundle/", import.meta.url);
const target = new URL("../design/components/", import.meta.url);
const site = config({ command: "build", mode: "production" });

// The names, in order, that the design system lists as components, each with a card of its own.
const CARDS = [
	"Box",
	"Button",
	"Doodles",
	"HotCocoa",
	"Mascot",
	"Note",
	"Section",
	"Socials",
];

// React, wherever a script asks for it, is the one lib/react.js puts at `window.React`, so the
// components and React DOM share it.
const globalReact: Plugin = {
	name: "choco:global-react",
	enforce: "pre",
	resolveId: (source) => (source === "react" ? "\0global-react" : undefined),
	load: (id) =>
		id === "\0global-react" ? "module.exports = window.React;" : undefined,
};

/** One classic script assigning `window.<name>`. */
async function script(name: string, input: string, plugins: PluginOption[]) {
	await build({
		root,
		configFile: false,
		publicDir: false,
		logLevel: "warn",
		plugins,
		css: site.css,
		define: {
			...site.define,
			"process.env.NODE_ENV": JSON.stringify("production"),
		},
		// Classic, so JSX is `React.createElement`, which the script finds on `window.React`.
		oxc: { jsx: { runtime: "classic" } },
		build: {
			outDir: fileURLToPath(out),
			emptyOutDir: false,
			assetsInlineLimit: () => true,
			lib: {
				entry: input,
				name,
				formats: ["iife"],
				fileName: () => `${name}.js`,
				cssFileName: "bundle",
			},
		},
	});
}

await rm(out, { recursive: true, force: true });
await mkdir(entries, { recursive: true });
const react = new URL("react.js", entries);
const reactDom = new URL("react-dom.js", entries);
await writeFile(react, 'import React from "react";\nexport default React;\n');
await writeFile(
	reactDom,
	'import ReactDOM from "react-dom";\nimport client from "react-dom/client";\nexport default { ...ReactDOM, ...client };\n',
);
await script("React", fileURLToPath(react), []);
await script("ReactDOM", fileURLToPath(reactDom), [globalReact]);
await script("Choco", "src/bundle.tsx", [
	globalReact,
	design(),
	notes(),
	tailwindcss(),
]);

const files: [string, string][] = [
	["React.js", "lib/react.js"],
	["ReactDOM.js", "lib/react-dom.js"],
	["Choco.js", "bundle.js"],
	["bundle.css", "bundle.css"],
];
await mkdir(new URL("lib/", target), { recursive: true });
for (const [built, path] of files) {
	const text = await readFile(new URL(built, out), "utf8");
	// The design system inlines its scripts and stylesheet, which one of these would end early.
	if (/<\/script|<!--|<\/style/i.test(text))
		throw new Error(
			`${built} has text that would end the element it's inlined in`,
		);
	if (path === "bundle.js")
		await writeFile(
			new URL(path, target),
			`/* @ds-bundle: ${JSON.stringify({ format: 4, namespace: "Choco", components: CARDS.map((name) => ({ name })) })} */\n${text}`,
		);
	else await copyFile(new URL(built, out), new URL(path, target));
}
