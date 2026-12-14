import json from "../../../design/tokens.json";
import { lead, literal, type Tokens, upright } from "./tokens";

const tokens: Tokens = json;

// The design system's faces, as the build serves them.
const served = import.meta.glob<string>("../../../design/fonts/*.woff2", {
	query: "?url",
	import: "default",
	eager: true,
});

/** The ground's colour in each theme, for the browser's chrome. */
export const grounds = (["light", "dark"] as const).map((theme) => ({
	theme,
	color: literal(tokens, "ground", theme),
}));

/** The first screen's faces, the headline's and the text's, for the page to preload. */
export const firstFaces = (["display", "text"] as const).map((key) => {
	const stack = tokens.type.families[key];
	if (!stack) throw new Error(`design/tokens.json has no ${key} family`);
	const font = upright(tokens.type.fonts, lead(stack));
	if (!font) throw new Error(`design/tokens.json has no ${key} face`);
	const url = served[`../../../design/${font.file}`];
	if (!url) throw new Error(`design/ has no ${font.file}`);
	return url;
});
