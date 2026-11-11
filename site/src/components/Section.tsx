import type { HTMLAttributes } from "react";
import styles from "./Section.module.css";

export type SectionProps = HTMLAttributes<HTMLElement>;

/** A product's section: a full-bleed band in the product's own ground, edged top and bottom with
 *  paper-cup scallops. Its `className` scopes the product's design system to it. */
export function Section({ children, ...section }: SectionProps) {
	return (
		<section {...section}>
			<div className={styles.scallopTop} aria-hidden="true" />
			<div className={styles.band}>{children}</div>
			<div className={styles.scallopBottom} aria-hidden="true" />
		</section>
	);
}
