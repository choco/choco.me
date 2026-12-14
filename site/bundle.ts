// Builds the design system's components from the site's, into design/components/: bundle.js, the
// components its previews mount, with the custom elements that give them their behaviour, Solid
// and its hyperscript `h`, as `window.Choco` (src/bundle.tsx); bundle.css, the site's own
// stylesheet with its faces inline, so a preview draws exactly as the site does; and index.d.ts,
// their types, for the design system to show their props.
import { execFileSync } from "node:child_process";
import { readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { build } from "vite";
import config from "./astro.config.ts";
import { designTokens } from "./plugins/design.ts";
import { notes } from "./plugins/notes.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const out = new URL("../build/design/", import.meta.url);
const target = new URL("../design/components/", import.meta.url);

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

await rm(out, { recursive: true, force: true });
await build({
	root,
	configFile: false,
	publicDir: false,
	logLevel: "warn",
	plugins: [solid(), designTokens(), notes(), tailwindcss()],
	css: config.vite?.css,
	define: { "process.env.NODE_ENV": JSON.stringify("production") },
	build: {
		outDir: fileURLToPath(out),
		emptyOutDir: false,
		assetsInlineLimit: () => true,
		lib: {
			entry: "src/bundle.tsx",
			name: "Choco",
			formats: ["iife"],
			fileName: () => "bundle.js",
			cssFileName: "bundle",
		},
	},
});

/** The components' types in one file: TypeScript's declarations of each module the bundle's entry
 *  reaches, its dependencies first. It's a reader's documentation, not a module, so the modules'
 *  imports of each other go, their declarations all being there, and the rest are gathered. */
async function types(): Promise<string> {
	const dir = new URL("types/", out);
	execFileSync(
		fileURLToPath(new URL("node_modules/.bin/tsc", import.meta.url)),
		[
			...["-p", "tsconfig.app.json", "--noEmit", "false"],
			...["--declaration", "--emitDeclarationOnly"],
			...["--rootDir", "src", "--outDir", fileURLToPath(dir)],
		],
		{ cwd: root, stdio: "inherit" },
	);
	const seen = new Set<string>();
	const outside = new Map<string, Set<string>>();
	const declarations: string[] = [];
	const visit = async (module: string) => {
		if (seen.has(module)) return;
		seen.add(module);
		const body: string[] = [];
		for (const line of (
			await readFile(new URL(`${module}.d.ts`, dir), "utf8")
		).split("\n")) {
			// An import for its effect, the stylesheet's, declares nothing.
			if (/^import "\./.test(line)) continue;
			const link = /^(import|export) (type )?\{([^}]*)\} from "([^"]+)";$/.exec(
				line,
			);
			if (!link) {
				body.push(line);
				continue;
			}
			const [, kind, , names, from] = link;
			if (!from.startsWith(".")) {
				const wanted = outside.get(from) ?? new Set();
				const named = names
					.split(",")
					.map((name) => name.replace(/^\s*type /, "").trim());
				for (const name of named) wanted.add(name);
				outside.set(from, wanted);
				// A dependency's export passed on is the bundle's too, under the name it's given.
				if (kind === "export")
					body.push(
						`export { ${named.map((name) => name.split(" as ").at(-1)).join(", ")} };`,
					);
				continue;
			}
			await visit(
				new URL(from, new URL(module, dir)).pathname.slice(
					new URL(dir).pathname.length,
				),
			);
			// A re-export under another name keeps the name; one under its own adds nothing.
			if (kind === "export" && names.includes(" as "))
				body.push(`export { ${names.trim()} };`);
		}
		declarations.push("", `// ${module}`, ...body);
	};
	await visit("bundle");
	return [
		"// The choco.me components' types, from the site's source (pnpm --dir site bundle).",
		...[...outside].map(
			([from, names]) =>
				`import type { ${[...names].sort().join(", ")} } from "${from}";`,
		),
		...declarations,
	]
		.join("\n")
		.replace(/\n{3,}/g, "\n\n");
}

for (const file of ["bundle.js", "bundle.css"]) {
	const text = await readFile(new URL(file, out), "utf8");
	// The design system inlines its scripts and stylesheet, which one of these would end early.
	if (/<\/script|<!--|<\/style/i.test(text))
		throw new Error(
			`${file} has text that would end the element it's inlined in`,
		);
	await writeFile(
		new URL(file, target),
		file === "bundle.js"
			? `/* @ds-bundle: ${JSON.stringify({ format: 4, namespace: "Choco", components: CARDS.map((name) => ({ name })) })} */\n${text}`
			: text,
	);
}
await writeFile(new URL("index.d.ts", target), `${await types()}\n`);
