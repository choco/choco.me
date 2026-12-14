declare module "@solidjs/web" {
	namespace JSX {
		interface IntrinsicElements {
			"choco-near-end": HTMLAttributes<HTMLElement>;
		}
	}
}

/** `<choco-near-end>`, the page's lower half: marks the root `data-near-end` while the viewport's
 *  middle line is in it, that is while the page is scrolled nearer its end than its top, so
 *  scrolling past the end shows the cocoa (main.css). A page too short to scroll stays unmarked. */
export class NearEnd extends HTMLElement {
	#middle?: IntersectionObserver;

	connectedCallback() {
		const root = document.documentElement;
		this.#middle = new IntersectionObserver(
			([entry]) =>
				root.toggleAttribute(
					"data-near-end",
					entry.isIntersecting && root.scrollHeight > root.clientHeight,
				),
			{ rootMargin: "-50% 0px -50% 0px" },
		);
		this.#middle.observe(this);
	}

	disconnectedCallback() {
		this.#middle?.disconnect();
	}
}

customElements.define("choco-near-end", NearEnd);
