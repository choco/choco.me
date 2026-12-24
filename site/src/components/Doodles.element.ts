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
 *  or a marked drawing (`data-clear`), once it's laid out and again when its size changes or the
 *  web fonts reflow its text; then shows the layers. */
export class Clearance extends HTMLElement {
	#size = new ResizeObserver(() => this.#check());

	connectedCallback() {
		// A check reads each spot's reach from the stylesheet, which the page's script can run
		// ahead of.
		if (document.readyState === "complete") this.#start();
		else window.addEventListener("load", this.#start, { once: true });
	}

	disconnectedCallback() {
		window.removeEventListener("load", this.#start);
		this.#size.disconnect();
		document.fonts.removeEventListener("loadingdone", this.#check);
	}

	#start = () => {
		this.#size.observe(this);
		// Each time faces finish loading, not once at document.fonts.ready: a face can arrive after
		// the page has loaded, as a note's does when the note asks for it.
		document.fonts.addEventListener("loadingdone", this.#check);
	};

	// Every measure comes before any change, so the page is laid out once per check. A clash only
	// hides a spot (visibility), so a hidden spot still measures where it is, and the size this is
	// observed for stays as it was.
	#check = () => {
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
	};
}
