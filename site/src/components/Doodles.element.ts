declare module "@solidjs/web" {
	namespace JSX {
		interface IntrinsicElements {
			"choco-clearance": HTMLAttributes<HTMLElement>;
		}
	}
}

function obstacles(root: HTMLElement): DOMRect[] {
	const boxes: DOMRect[] = [];
	for (const element of root.querySelectorAll("[data-clear]"))
		boxes.push(element.getBoundingClientRect());
	// The text outside the marked elements, whose boxes already hold theirs, and outside the layers.
	const walker = document.createTreeWalker(
		root,
		NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
		(node) =>
			node instanceof Element && node.matches("[data-clear], [data-doodles]")
				? NodeFilter.FILTER_REJECT
				: NodeFilter.FILTER_ACCEPT,
	);
	const range = document.createRange();
	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
		range.selectNodeContents(node);
		for (const rect of range.getClientRects())
			if (rect.width > 0) boxes.push(rect);
	}
	return boxes;
}

/** `<choco-clearance>` (`Cleared`): hides each scattered thing inside it that would overlap text
 *  or a marked drawing (`data-clear`), once it's laid out and again when the window's width
 *  changes or the web fonts reflow its text; then shows the layers. */
export class Clearance extends HTMLElement {
	#frame = 0;
	#width = 0;

	connectedCallback() {
		this.#width = window.innerWidth;
		this.#schedule();
		// Each time faces finish loading, not document.fonts.ready, which the page's script can
		// find settled before the stylesheet has asked for any.
		document.fonts.addEventListener("loadingdone", this.#schedule);
		window.addEventListener("resize", this.#resized);
	}

	disconnectedCallback() {
		cancelAnimationFrame(this.#frame);
		document.fonts.removeEventListener("loadingdone", this.#schedule);
		window.removeEventListener("resize", this.#resized);
	}

	#schedule = () => {
		cancelAnimationFrame(this.#frame);
		this.#frame = requestAnimationFrame(() => this.#check());
	};

	// Only the width moves anything; a phone's toolbar sliding away resizes the window too.
	#resized = () => {
		if (window.innerWidth === this.#width) return;
		this.#width = window.innerWidth;
		this.#schedule();
	};

	// Every measure comes before any change, so the page is laid out once per check. A clash only
	// hides a spot (visibility), so a hidden spot still measures where it is.
	#check() {
		const spots = [...this.querySelectorAll<HTMLElement>("[data-spot]")];
		const boxes = obstacles(this);
		const clashes = spots.map((spot) => {
			const rect = spot.getBoundingClientRect();
			if (rect.width === 0) return false;
			const style = getComputedStyle(spot);
			const reach = (side: "x" | "up" | "down") => {
				const value = Number.parseFloat(
					style.getPropertyValue(`--reach-${side}`),
				);
				if (Number.isNaN(value))
					throw new Error(`a scattered thing's spot has no --reach-${side}`);
				return value;
			};
			const left = rect.left - reach("x");
			const right = rect.right + reach("x");
			const top = rect.top - reach("up");
			const bottom = rect.bottom + reach("down");
			return boxes.some(
				(box) =>
					left < box.right &&
					right > box.left &&
					top < box.bottom &&
					bottom > box.top,
			);
		});
		for (const [i, spot] of spots.entries())
			spot.toggleAttribute("data-clash", clashes[i]);
		for (const layer of this.querySelectorAll<HTMLElement>("[data-doodles]"))
			layer.dataset.ready = "";
	}
}

customElements.define("choco-clearance", Clearance);
