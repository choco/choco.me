import { type JSX, NoHydration } from "@solidjs/web";
import { Cleared } from "./Doodles";
import { Footer } from "./Footer";
import styles from "./Page.module.css";

/** A page of the site: its content, the hot cocoa under it, and the clearance check over both.
 *
 *  The page is static HTML that never hydrates, so it renders without Solid's hydration keys.
 *  Astro's Solid renderer would leave them on the page's outermost elements, which it creates
 *  before wrapping them in its own `NoHydration`. */
export function Page(props: { class?: string; children: JSX.Element }) {
	return (
		<NoHydration>
			<Cleared class={styles.page}>
				<main class={props.class}>{props.children}</main>
				<Footer class={styles.footer} />
				<choco-near-end class={styles.lowerHalf} />
			</Cleared>
		</NoHydration>
	);
}
