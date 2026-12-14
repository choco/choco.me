import type { JSX } from "@solidjs/web";
import styles from "./Article.module.css";
import { Button } from "./components/Button";
import { Page } from "./components/Page";
import type { Post } from "./components/Writing";

/** A post's page: its date and reading time in its flavour, its title, its words as its Markdown
 *  renders them, and a way back to the rest of the writing. */
export function Article(props: { post: Post; children: JSX.Element }) {
	return (
		<Page class={styles.main}>
			<article
				class="column"
				style={{ "--tint": `var(--${props.post.flavour}-text)` }}
			>
				<header class={styles.head}>
					<p class={["label", styles.label]}>
						{`${props.post.date} · ${props.post.minutes} min read`}
					</p>
					<h1 class="display-l">{props.post.title}</h1>
				</header>
				<div class={styles.body}>{props.children}</div>
				<Button
					variant="secondary"
					class={styles.back}
					href="/#writing"
					data-clear
				>
					Back to the kitchen
				</Button>
			</article>
		</Page>
	);
}
