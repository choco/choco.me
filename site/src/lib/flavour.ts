import type { JSX } from "@solidjs/web";

export const FLAVOURS = [
	"strawberry",
	"apricot",
	"lemon",
	"pistachio",
	"blueberry",
	"lavender",
] as const;

export type Flavour = (typeof FLAVOURS)[number];

/** An inline style setting `--flavour` to a flavour's colour. */
export const flavour = (name: Flavour): JSX.CSSProperties => ({
	"--flavour": `var(--${name})`,
});
