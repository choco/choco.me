/** `<choco-mascot>` (`Mascot`), the chocolate bar: its eyes, the `[data-eyes]` <svg> inside it,
 *  follow the pointer while it's on screen, unless the visitor asks for less motion. */
export class Mascot extends HTMLElement {
	#frame = 0;
	#lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
	#onScreen = new IntersectionObserver(([entry]) => {
		if (entry.isIntersecting)
			window.addEventListener("pointermove", this.#look, { passive: true });
		else window.removeEventListener("pointermove", this.#look);
	});

	connectedCallback() {
		this.#lessMotion.addEventListener("change", this.#follow);
		this.#follow();
	}

	disconnectedCallback() {
		this.#lessMotion.removeEventListener("change", this.#follow);
		this.#stop();
	}

	#follow = () => {
		if (this.#lessMotion.matches) this.#stop();
		else this.#onScreen.observe(this);
	};

	#stop() {
		this.#onScreen.disconnect();
		cancelAnimationFrame(this.#frame);
		window.removeEventListener("pointermove", this.#look);
	}

	#look = (event: PointerEvent) => {
		cancelAnimationFrame(this.#frame);
		this.#frame = requestAnimationFrame(() => {
			const eyes = this.querySelector<SVGSVGElement>("[data-eyes]");
			if (!eyes) throw new Error("the mascot has no eyes");
			const box = this.getBoundingClientRect();
			const dx = event.clientX - (box.left + box.width / 2);
			const dy = event.clientY - (box.top + box.height * 0.58);
			const distance = Math.hypot(dx, dy) || 1;
			// Up to 3.4 of the viewBox's units.
			const reach = (Math.min(1, distance / 260) * 3.4 * box.width) / 164;
			eyes.style.translate = `${((dx / distance) * reach).toFixed(1)}px ${((dy / distance) * reach).toFixed(1)}px`;
		});
	};
}
