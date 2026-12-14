import type { JSX } from "@solidjs/web";
import type { Flavour } from "../lib/flavour";
import styles from "./RecipeCard.module.css";

export interface RecipeCardProps {
	href?: string;
	flavour: Flavour;
	band?: number;
	class?: JSX.ClassValue;
	style?: JSX.CSSProperties;
	children: JSX.Element;
	"data-clear"?: boolean;
}

/** A recipe card: white with a lined edge, and a band of scallops in its flavour across its top,
 *  `band` pixels tall a scallop. A link when it has an `href`. Its parent places it, positioned,
 *  and sizes it. */
export function RecipeCard(props: RecipeCardProps) {
	const card = () => ({
		class: [styles.card, props.class],
		style: {
			"--flavour": `var(--${props.flavour})`,
			"--band": `${props.band ?? 30}px`,
			...props.style,
		},
		"data-clear": props["data-clear"],
	});
	const content = () => (
		<>
			<span class={styles.band} aria-hidden="true" />
			{props.children}
		</>
	);
	return props.href ? (
		<a href={props.href} {...card()}>
			{content()}
		</a>
	) : (
		<span {...card()}>{content()}</span>
	);
}
