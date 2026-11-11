import type { AnchorHTMLAttributes } from "react";
import { cx } from "../lib/cx";
import styles from "./Button.module.css";

/** The design system's button, as a link: `primary` in chocolate, or `flavour` in the `--flavour`
 *  it's set to, lemon by default. */
export function Button({
	variant,
	className,
	children,
	...link
}: {
	variant: "primary" | "flavour";
} & AnchorHTMLAttributes<HTMLAnchorElement>) {
	return (
		<a className={cx(styles.button, styles[variant], className)} {...link}>
			{children}
		</a>
	);
}
