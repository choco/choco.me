import { vars } from "./vars";

export type Flavour =
	| "strawberry"
	| "apricot"
	| "lemon"
	| "pistachio"
	| "blueberry"
	| "lavender";

/** An inline style setting `--flavour` to a flavour's colour. */
export const flavour = (name: Flavour) =>
	vars({ "--flavour": `var(--${name})` });
