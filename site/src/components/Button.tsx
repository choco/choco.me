import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import styles from "./Button.module.css";

export type ButtonProps = {
	variant: "primary" | "secondary" | "flavour";
} & JSX.AnchorHTMLAttributes<HTMLAnchorElement>;

/** The design system's button, as a link: `primary` in chocolate, `secondary` on the surface with
 *  a strong edge, or `flavour` in the `--flavour` it's set to, lemon by default. */
export function Button(props: ButtonProps) {
	const link = omit(props, "variant", "class", "children");
	return (
		<a class={[styles.button, styles[props.variant], props.class]} {...link}>
			{props.children}
		</a>
	);
}
