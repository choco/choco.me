import type { CSSProperties, ReactNode } from "react";
import { cx } from "../lib/cx";
import type { Flavour } from "../lib/flavour";
import { vars } from "../lib/vars";
import styles from "./RecipeCard.module.css";

export interface RecipeCardProps {
	href?: string;
	flavour: Flavour;
	band?: number;
	className?: string;
	style?: CSSProperties;
	children: ReactNode;
	"data-clear"?: boolean;
}

/** A recipe card: white with a lined edge, and a band of scallops in its flavour across its top,
 *  `band` pixels tall a scallop. A link when it has an `href`. Its parent places it, positioned,
 *  and sizes it. */
export function RecipeCard({
	href,
	flavour,
	band = 30,
	className,
	style,
	children,
	"data-clear": clear,
}: RecipeCardProps) {
	const card = {
		className: cx(styles.card, className),
		style: {
			...vars({ "--flavour": `var(--${flavour})`, "--band": `${band}px` }),
			...style,
		},
		"data-clear": clear,
	};
	const content = (
		<>
			<span className={styles.band} aria-hidden="true" />
			{children}
		</>
	);
	return href ? (
		<a href={href} {...card}>
			{content}
		</a>
	) : (
		<span {...card}>{content}</span>
	);
}
