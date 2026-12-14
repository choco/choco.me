import { Hero } from "./components/Hero";
import { Nightcap } from "./components/Nightcap";
import { Page } from "./components/Page";
import { type Post, Writing } from "./components/Writing";

/** The page: the hello and the box, Nightcap in its own band, the writing, and the hot cocoa. */
export function App(props: { posts: Post[] }) {
	return (
		<Page>
			<Hero posts={props.posts.length} />
			<Nightcap />
			<Writing posts={props.posts} />
		</Page>
	);
}
