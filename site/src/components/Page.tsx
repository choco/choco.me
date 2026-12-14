import type { JSX } from "@solidjs/web";
import { Cleared } from "./Doodles";
import { Footer } from "./Footer";
import styles from "./Page.module.css";

/** A page of the site: its content, the hot cocoa under it, and the clearance check over both. */
export function Page(props: { class?: string; children: JSX.Element }) {
	return (
		<Cleared class={styles.page}>
			<main class={props.class}>{props.children}</main>
			<Footer class={styles.footer} />
			<choco-near-end class={styles.lowerHalf} />
		</Cleared>
	);
}
