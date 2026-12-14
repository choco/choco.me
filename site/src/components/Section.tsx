import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import styles from "./Section.module.css";

export type SectionProps = JSX.HTMLAttributes<HTMLElement>;

/** A product's section: a full-bleed band in the product's own ground, edged top and bottom with
 *  paper-cup scallops. Its `class` scopes the product's design system to it. */
export function Section(props: SectionProps) {
	const section = omit(props, "children");
	return (
		<section {...section}>
			<div class={styles.scallopTop} aria-hidden="true" />
			<div class={styles.band}>{props.children}</div>
			<div class={styles.scallopBottom} aria-hidden="true" />
		</section>
	);
}
