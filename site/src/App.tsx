import { Hero } from "./components/Hero";
import { Nightcap } from "./components/Nightcap";
import { Page } from "./components/Page";
import { Writing } from "./components/Writing";

/** The page: the hello and the box, Nightcap in its own band, the writing, and the hot cocoa. */
export function App() {
	return (
		<Page>
			<Hero />
			<Nightcap />
			<Writing />
		</Page>
	);
}
