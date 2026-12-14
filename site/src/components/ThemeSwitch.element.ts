import { type Choice, isChoice, THEME_KEY } from "../lib/theme";

declare module "@solidjs/web" {
	namespace JSX {
		interface IntrinsicElements {
			"choco-theme-switch": HTMLAttributes<HTMLElement>;
		}
	}
}

/** Points the browser's chrome at a choice. Each page has a theme-color for each appearance
 *  (plugins/design.ts): a light or dark choice turns on that one and off the other, and the
 *  system's hands both back to their media queries. */
function tintChrome(choice: Choice) {
	for (const meta of document.querySelectorAll<HTMLMetaElement>(
		'meta[name="theme-color"]',
	)) {
		const scheme = meta.dataset.scheme;
		meta.media =
			choice === "system"
				? `(prefers-color-scheme: ${scheme})`
				: choice === scheme
					? "all"
					: "not all";
	}
}

/** `<choco-theme-switch>` (`ThemeSwitch`): its buttons, each with the choice it makes as
 *  `data-choice`, show the page's appearance choice and make it. */
export class ThemeSwitch extends HTMLElement {
	connectedCallback() {
		const saved = document.documentElement.dataset.theme;
		if (saved === "light" || saved === "dark") this.#show(saved);
		this.addEventListener("click", this.#clicked);
	}

	disconnectedCallback() {
		this.removeEventListener("click", this.#clicked);
	}

	#clicked = (event: MouseEvent) => {
		if (!(event.target instanceof Element)) return;
		const choice =
			event.target.closest<HTMLElement>("[data-choice]")?.dataset.choice;
		if (choice === undefined) return;
		if (!isChoice(choice)) throw new Error(`"${choice}" isn't a choice`);
		if (choice === "system") delete document.documentElement.dataset.theme;
		else document.documentElement.dataset.theme = choice;
		this.#show(choice);
		// Storage can be refused (blocked site data); the choice still holds for this visit.
		try {
			if (choice === "system") localStorage.removeItem(THEME_KEY);
			else localStorage.setItem(THEME_KEY, choice);
		} catch {}
	};

	#show(choice: Choice) {
		for (const button of this.querySelectorAll<HTMLElement>("[data-choice]"))
			button.setAttribute(
				"aria-pressed",
				String(button.dataset.choice === choice),
			);
		tintChrome(choice);
	}
}

customElements.define("choco-theme-switch", ThemeSwitch);
