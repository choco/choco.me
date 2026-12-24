import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createFontStack } from "@capsizecss/core";
import arial from "@capsizecss/metrics/arial";
import georgia from "@capsizecss/metrics/georgia";
import notoSerif from "@capsizecss/metrics/notoSerif";
import roboto from "@capsizecss/metrics/roboto";
import { fromBuffer } from "@capsizecss/unpack";
import type { AstroIntegration } from "astro";
import subsetFont from "subset-font";
import { type Plugin, searchForWorkspaceRoot } from "vite";
import {
	type Font,
	lead,
	type Token,
	type Tokens,
	upright,
	type Value,
} from "../src/lib/tokens.ts";

const choco = {
	design: fileURLToPath(new URL("../../design/", import.meta.url)),
	tokens: fileURLToPath(new URL("../../design/tokens.json", import.meta.url)),
	licences: fileURLToPath(new URL("../../design/licenses/", import.meta.url)),
	styles: fileURLToPath(new URL("../src/styles/", import.meta.url)),
	output: fileURLToPath(new URL("../src/styles/tokens.css", import.meta.url)),
};
const vendor = fileURLToPath(new URL("../vendor/", import.meta.url));

/** Each product whose section wears its own design system, vendored in site/vendor/<product>/
 *  and scoped to the section's `<product>-scope` class. */
const products = readdirSync(vendor, { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map(({ name }) => ({
		name,
		dir: `${vendor}${name}/`,
		tokens: `${vendor}${name}/tokens.json`,
		licences: `${vendor}${name}/licenses/`,
		output: `${choco.styles}${name}.css`,
		scope: `.${name}-scope`,
	}));
type Product = (typeof products)[number];

// The weight each variable face's stand-ins are sized at: the text a late face would move most, the
// hello in Gluten, the notes in Shantell Sans and paragraphs in the rest.
const MATCHED_AT: Record<string, number> = {
	Gluten: 900,
	Onest: 400,
	"Shantell Sans": 500,
	Figtree: 400,
};

// Arial Black's metrics, which Capsize has none of, as its unpack package reads them from the font.
const arialBlack = {
	familyName: "Arial Black",
	fullName: "Arial Black",
	postscriptName: "Arial-Black",
	ascent: 2254,
	descent: -634,
	lineGap: 0,
	unitsPerEm: 2048,
	xWidthAvg: 1133,
};

const read = (file: string): Tokens => JSON.parse(readFileSync(file, "utf8"));

/** The face a design system type style draws with: its family's font file, and the axes the style
 *  sets it at, its weight among them. */
export function styleFace(name: string): {
	family: string;
	file: string;
	axes: Record<string, number>;
} {
	const tokens = read(choco.tokens);
	const group = tokens.type.groups.find((group) =>
		group.styles.some((style) => style.name === name),
	);
	const style = group?.styles.find((style) => style.name === name);
	if (!group || !style) throw new Error(`design/tokens.json has no ${name}`);
	const stack = tokens.type.families[group.family];
	const font = stack && upright(tokens.type.fonts, lead(stack));
	if (!font) throw new Error(`design/tokens.json has no ${group.family} face`);
	return {
		family: font.family,
		file: choco.design + font.file,
		axes: { ...tokens.type.variations?.[group.family], wght: style.fontWeight },
	};
}

// A family's axis values as font-variation-settings.
const settings = (tokens: Tokens, family: string) =>
	Object.entries(tokens.type.variations?.[family] ?? {})
		.map(([tag, value]) => `"${tag}" ${value}`)
		.join(", ") || "normal";

// A value that names another token, such as "{cocoa}", is that token's variable.
const css = (value: string) =>
	/^\{.+\}$/.test(value) ? `var(--${value.slice(1, -1)})` : value;

function themed(
	file: string,
	token: Token<Value>,
	theme: "light" | "dark",
): string {
	const value =
		typeof token.value === "string" ? token.value : token.value[theme];
	if (value === undefined)
		throw new Error(`${file}: ${token.name} has no ${theme} value`);
	return css(value);
}

/** The page's appearance: the system's, or the one chosen (`data-theme`), which every colour token
 *  follows through light-dark(). On paper it's light. */
const colorScheme = [
	":root{color-scheme:light}",
	"@media screen{",
	":root{color-scheme:light dark}",
	// Safari's Adaptive Dark Mode darkens a page that's merely light while the system is dark.
	':root[data-theme="light"]{color-scheme:only light}',
	':root[data-theme="dark"]{color-scheme:dark}',
	"}",
];

/** A theme's rules for `scope`: each colour once, with `declarations`, as light-dark() of its two
 *  values where they differ; and each shadow, which light-dark() can't hold, light there and dark
 *  for the dark system appearance unless the page was set to light, and for an explicit dark
 *  choice. */
function themeRules(
	file: string,
	tokens: Tokens,
	scope: string,
	declarations: string[],
): string[] {
	const colours = tokens.color.tokens.map(
		(token) =>
			`--${token.name}:${
				typeof token.value === "string"
					? css(token.value)
					: `light-dark(${themed(file, token, "light")}, ${themed(file, token, "dark")})`
			}`,
	);
	const shadows = tokens.shadow?.tokens ?? [];
	const light = shadows.map(
		(token) => `--${token.name}:${themed(file, token, "light")}`,
	);
	const dark = shadows
		.filter((token) => typeof token.value === "object")
		.map((token) => `--${token.name}:${themed(file, token, "dark")}`)
		.join(";");
	const within = scope === ":root" ? "" : ` ${scope}`;
	return [
		`${scope}{${[...colours, ...light, ...declarations].join(";")}}`,
		...(dark
			? [
					`@media (prefers-color-scheme: dark){:root:not([data-theme="light"])${within}{${dark}}}`,
					`:root[data-theme="dark"]${within}{${dark}}`,
				]
			: []),
	];
}

// In rem, so text follows the size the visitor's browser is set to; the tokens' px are at 16px.
const rem = (size: string) => {
	if (!/^[\d.]+px$/.test(size)) throw new Error(`${size} isn't a size in px`);
	return `${Number.parseFloat(size) / 16}rem`;
};

/** The type styles as classes within `scope`, in the components layer so a component's own module
 *  sets over them. Each sets its tracking and its family's axes, normal if it has none, so a
 *  product's style replaces choco.me's of the same name whole. */
const typeClasses = (tokens: Tokens, scope: string) =>
	`@layer components{${tokens.type.groups
		.flatMap(({ family, styles }) =>
			styles.map(
				(style) =>
					`${scope}.${style.name}{font:${style.fontWeight} ${rem(style.fontSize)}/${style.lineHeight} var(--family-${family});font-variation-settings:var(--variations-${family});letter-spacing:${style.letterSpacing ?? "normal"}}`,
			),
		)
		.join("")}}`;

/** Each family's stack as --family-<name>, and its axis values as --variations-<name>, which the
 *  `font` shorthand resets: a rule setting a family with it sets them after it. A product's scope
 *  swaps both for its own. */
const familyVariables = (tokens: Tokens, stacks: Record<string, string>) =>
	Object.entries(stacks).flatMap(([family, stack]) => [
		`--family-${family}:${stack}`,
		`--variations-${family}:${settings(tokens, family)}`,
	]);

const declare = (tokens: Token[]) =>
	tokens.map(({ name, value }) => `--${name}:${value}`);

const fontFaces = (fonts: Font[], dir: string) =>
	fonts.map(
		(font) =>
			`@font-face{font-family:"${font.family}";src:url("${dir}${font.file}") format("woff2");font-weight:${font.weight};font-style:${font.style ?? "normal"};font-display:swap}`,
	);

type Axes = Record<string, number | { min: number; max: number }>;

/** A font with its axes set or narrowed, keeping every glyph, as an sfnt. */
export function instance(font: Buffer, variationAxes: Axes): Promise<Buffer> {
	// In a variable, since subset-font's types lack keepAllGlyphs and a literal may not add to them.
	const options = {
		targetFormat: "sfnt" as const,
		keepAllGlyphs: true,
		variationAxes,
	};
	return subsetFont(font, "", options);
}

/** Stand-ins for a face while it loads: local fonts sized and spaced to the face's metrics, at the
 *  axes its family is set at, so the swap to it moves nothing. Their @font-face rules, and the
 *  face's stack with them after it. */
async function standIns(
	font: Font,
	file: string,
	stack: string,
	axes: Record<string, number>,
) {
	let source: Buffer = readFileSync(file);
	if (font.weight.includes(" ")) {
		const wght = MATCHED_AT[font.family];
		if (wght === undefined)
			throw new Error(`no weight to size ${font.family}'s stand-ins at`);
		source = await instance(source, { ...axes, wght });
	}
	const metrics = await fromBuffer(source);
	const locals =
		stack.split(", ").at(-1) === "serif"
			? [georgia, notoSerif]
			: [arial, roboto];
	const face = { ...metrics, familyName: font.family };
	const { fontFamily, fontFaces } = createFontStack([face, ...locals]);
	// createFontStack lists the face, then a stand-in for each local font, then the locals.
	const named = fontFamily.split(", ").slice(1, 1 + locals.length);
	const [first, ...rest] = stack.split(", ");
	if (font.family !== "Gluten")
		return { faces: fontFaces, stack: [first, ...named, ...rest].join(", ") };
	// Gluten is so wide and low that Arial, sized to its width, stands tall enough to run into the
	// line above. Arial Black is nearer its proportions, where the system has it; its weight is
	// declared so the browser doesn't embolden it.
	const black = createFontStack([face, arialBlack], {
		fontFaceProperties: { fontWeight: font.weight },
	});
	return {
		faces: `${black.fontFaces}\n${fontFaces}`,
		stack: [first, '"Gluten Fallback"', ...named, ...rest].join(", "),
	};
}

/** Each family's stack with its face's stand-ins, and their @font-face rules. A family whose face
 *  isn't among the `fonts` shipped from `dir` keeps its stack. */
async function families(tokens: Tokens, dir: string, fonts: Font[]) {
	const faces: string[] = [];
	const stacks: Record<string, string> = {};
	for (const [key, stack] of Object.entries(tokens.type.families)) {
		const font = upright(fonts, lead(stack));
		if (!font) {
			stacks[key] = stack;
			continue;
		}
		const fitted = await standIns(
			font,
			dir + font.file,
			stack,
			tokens.type.variations?.[key] ?? {},
		);
		faces.push(fitted.faces);
		stacks[key] = fitted.stack;
	}
	return { faces, stacks };
}

type Families = Awaited<ReturnType<typeof families>>;

/** choco.me's tokens as CSS: the fonts and their stand-ins, the page's appearance, and the tokens as
 *  variables, each colour following it. */
function chocoCss(tokens: Tokens, { faces, stacks }: Families): string {
	const file = "design/tokens.json";
	const plain = [
		...(tokens.spacing?.tokens ?? []),
		...(tokens.radius?.tokens ?? []),
		...(tokens.layout?.tokens ?? []),
		...(tokens.easing?.tokens ?? []),
		...(tokens.duration?.tokens ?? []),
	];
	return [
		`/* Generated from ${file} by site/plugins/design.ts. */`,
		...fontFaces(tokens.type.fonts, "../../../design/"),
		...faces,
		...colorScheme,
		...themeRules(file, tokens, ":root", [
			...declare(plain),
			...familyVariables(tokens, stacks),
		]),
		typeClasses(tokens, ""),
		"",
	].join("\n");
}

// The faces a product's section sets: those vendored with its tokens.
const vendored = (product: Product, tokens: Tokens) =>
	tokens.type.fonts.filter((font) => existsSync(product.dir + font.file));

/** A product's tokens, scoped to its section's class, following the page's appearance. */
function productCss(
	product: Product,
	tokens: Tokens,
	fonts: Font[],
	{ faces, stacks }: Families,
): string {
	const file = `site/vendor/${product.name}/tokens.json`;
	return [
		`/* Generated from ${file} by site/plugins/design.ts. */`,
		...fontFaces(fonts, `../../vendor/${product.name}/`),
		...faces,
		...themeRules(file, tokens, product.scope, [
			...declare(tokens.radius?.tokens ?? []),
			...familyVariables(tokens, stacks),
			"font-family:var(--family-text)",
			"color:var(--ink)",
		]),
		typeClasses(tokens, `${product.scope} `),
		"",
	].join("\n");
}

export function write(output: string, content: string | Uint8Array) {
	const data = typeof content === "string" ? Buffer.from(content) : content;
	// Unchanged content leaves the file alone, so the dev server doesn't reload for nothing.
	if (!existsSync(output) || !readFileSync(output).equals(data)) {
		mkdirSync(dirname(output), { recursive: true });
		writeFileSync(output, data);
	}
}

async function writeTokens() {
	const tokens = read(choco.tokens);
	write(
		choco.output,
		chocoCss(tokens, await families(tokens, choco.design, tokens.type.fonts)),
	);
	for (const product of products) {
		const productTokens = read(product.tokens);
		const fonts = vendored(product, productTokens);
		write(
			product.output,
			productCss(
				product,
				productTokens,
				fonts,
				await families(productTokens, product.dir, fonts),
			),
		);
	}
}

const sources = [choco.tokens, ...products.map((product) => product.tokens)];

/** What the site and the design system's bundle take from the rest of the repo:
 *  src/styles/tokens.css from the design system's tokens, setting its faces from design/fonts/, and
 *  src/styles/<product>.css from each vendored product's, each with stand-ins sized to its faces,
 *  all written before Vite reads anything and again when their sources change while serving. */
export function designTokens(): Plugin {
	return {
		name: "choco:design",
		async config(config) {
			await writeTokens();
			// tokens.css sets the design system's faces from design/fonts/, outside the site.
			return {
				server: {
					fs: {
						allow: [
							searchForWorkspaceRoot(config.root ?? process.cwd()),
							`${choco.design}fonts/`,
						],
					},
				},
			};
		},
		configureServer(server) {
			server.watcher.add(sources);
			server.watcher.on("change", (path) => {
				// A file caught half-saved is reported, and written from again on its next change.
				if (sources.includes(path))
					writeTokens().catch((error) =>
						server.config.logger.error(`${path}: ${error.message}`),
					);
			});
		},
	};
}

/** The licences of the fonts the site ships, under licenses/ in the built site. */
export function licences(): AstroIntegration {
	return {
		name: "choco:licences",
		hooks: {
			"astro:build:done": ({ dir }) => {
				const licences = new URL("licenses/", dir);
				mkdirSync(licences, { recursive: true });
				for (const source of [
					choco.licences,
					...products.map((product) => product.licences),
				])
					for (const licence of readdirSync(source).filter((name) =>
						name.endsWith(".txt"),
					))
						copyFileSync(source + licence, new URL(licence, licences));
			},
		},
	};
}
