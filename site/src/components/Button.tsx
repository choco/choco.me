import type { AnchorHTMLAttributes } from "react";
import { cx } from "../lib/cx";
import styles from "./Button.module.css";

export type ButtonProps = {
	variant: "primary" | "secondary" | "flavour";
} & AnchorHTMLAttributes<HTMLAnchorElement>;

/** The design system's button, as a link: `primary` in chocolate, `secondary` on the surface with
 *  a strong edge, or `flavour` in the `--flavour` it's set to, lemon by default. */
export function Button({ variant, className, children, ...link }: ButtonProps) {
	return (
		<a className={cx(styles.button, styles[variant], className)} {...link}>
			{children}
		</a>
	);
}
