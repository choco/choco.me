import { font } from "virtual:note-letters";

declare module "@solidjs/web" {
	namespace JSX {
		interface IntrinsicElements {
			"choco-note": HTMLAttributes<HTMLElement>;
		}
	}
}

/** `<choco-note>` (`Note`): marks itself `data-loaded` once Shantell Sans has loaded, which sets
 *  its letters bouncing over the plain line (Note.module.css), since their edges fit that face
 *  alone. */
export class Note extends HTMLElement {
	connectedCallback() {
		// document.fonts knows the face only once the stylesheet has loaded, which the page's
		// script can run ahead of.
		if (document.readyState === "complete") this.#load();
		else window.addEventListener("load", this.#load, { once: true });
	}

	disconnectedCallback() {
		window.removeEventListener("load", this.#load);
	}

	#load = () => {
		document.fonts.load(font).then((faces) => {
			if (faces.length === 0) throw new Error(`no face for ${font}`);
			this.dataset.loaded = "";
		});
	};
}

customElements.define("choco-note", Note);
