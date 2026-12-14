import type { JSX } from "@solidjs/web";

export type Flavour =
	| "strawberry"
	| "apricot"
	| "lemon"
	| "pistachio"
	| "blueberry"
	| "lavender";

/** An inline style setting `--flavour` to a flavour's colour. */
export const flavour = (name: Flavour): JSX.CSSProperties => ({
	"--flavour": `var(--${name})`,
});
