/** The shape of a design system's tokens.json: the design system's own (design/), and each
 *  vendored product's (site/vendor/<product>/). */
export interface Tokens {
	color: { tokens: Token<Value>[] };
	spacing?: { tokens: Token[] };
	radius?: { tokens: Token[] };
	shadow?: { tokens: Token<Value>[] };
	layout?: { tokens: Token[] };
	easing?: { tokens: Token[] };
	duration?: { tokens: Token[] };
	type: {
		families: Record<string, string>;
		/** Axis values a family is set at, beyond its weight, by family. */
		variations?: Record<string, Record<string, number>>;
		fonts: Font[];
		groups: { family: string; styles: TypeStyle[] }[];
	};
}

/** A value for both themes, or one for each. */
export type Value = string | { light: string; dark: string };

export interface Token<V = string> {
	name: string;
	value: V;
}

export interface Font {
	family: string;
	weight: string;
	style?: string;
	file: string;
}

export interface TypeStyle {
	name: string;
	fontSize: string;
	lineHeight: number;
	fontWeight: number;
	letterSpacing?: string;
}

/** A colour's literal value in a theme, for markup outside the stylesheet. */
export function literal(
	tokens: Tokens,
	name: string,
	theme: "light" | "dark",
): string {
	const token = tokens.color.tokens.find((token) => token.name === name);
	if (!token) throw new Error(`tokens.json has no ${name}`);
	const value =
		typeof token.value === "string" ? token.value : token.value[theme];
	const reference = /^\{(.+)\}$/.exec(value);
	return reference ? literal(tokens, reference[1], theme) : value;
}

/** The face a stack leads with. */
export const lead = (stack: string) => stack.split(", ")[0].replaceAll('"', "");

/** A family's upright face. */
export const upright = (fonts: Font[], family: string) =>
	fonts.find((font) => font.family === family && font.style !== "italic");
