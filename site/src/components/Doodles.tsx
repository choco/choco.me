import {
	type CSSProperties,
	type ReactNode,
	type RefObject,
	useEffect,
} from "react";
import { cx } from "../lib/cx";
import type { Flavour } from "../lib/flavour";
import { vars } from "../lib/vars";
import styles from "./Doodles.module.css";
import { Doodle, type DoodleKind } from "./icons";

/** Where a scattered thing sits: across in percent of its layer, down in any length. On phones it
 *  sits at `phone`, or isn't drawn when that's left out. */
export interface Placed {
	x: string;
	y: string;
	phone?: { x: string; y: string };
}

/** A layer of things scattered behind a section's content, hidden until the page's clearance
 *  check has run, so none is ever seen on top of text. */
export function Scatter({
	className,
	children,
}: {
	className?: string;
	children: ReactNode;
}) {
	return (
		<div
			className={cx(styles.layer, className)}
			aria-hidden="true"
			data-doodles
		>
			{children}
		</div>
	);
}

/** One scattered thing's spot in a `Scatter`. Its `className` sizes it and gives its reach:
 *  `--reach-x`, `--reach-up` and `--reach-down`, how far its motion carries it past the spot, which
 *  the clearance check keeps clear too. */
export function Spot({
	at,
	className,
	children,
}: {
	at: Placed;
	className: string;
	children: ReactNode;
}) {
	return (
		<span
			className={cx(styles.spot, className)}
			style={vars({
				"--x": at.x,
				"--y": at.y,
				...(at.phone && { "--phone-x": at.phone.x, "--phone-y": at.phone.y }),
			})}
			data-spot
			data-phone={at.phone ? "" : undefined}
		>
			{children}
		</span>
	);
}

/** A sprinkle filling its spot, in a flavour and turned, moved by `className`'s animation. */
export function Sprinkle({
	flavour,
	turn,
	className,
	style,
}: {
	flavour: Flavour;
	turn: number;
	className: string;
	style?: CSSProperties;
}) {
	return (
		<span
			className={cx(styles.sprinkle, className)}
			style={{
				...vars({ "--tint": `var(--${flavour})`, "--turn": `${turn}deg` }),
				...style,
			}}
		/>
	);
}

export type Scatterable =
	| (Placed & { kind: DoodleKind; flavour: Flavour })
	| (Placed & { kind: "sprinkle"; flavour: Flavour; turn: number });

export interface DoodlesProps {
	items: Scatterable[];
}

/** The design system's line doodles and sprinkles, scattered behind a section. */
export function Doodles({ items }: DoodlesProps) {
	return (
		<Scatter>
			{items.map((item) =>
				item.kind === "sprinkle" ? (
					<Spot
						key={`${item.kind}-${item.x}-${item.y}`}
						at={item}
						className={styles.sprinkleSpot}
					>
						<Sprinkle
							flavour={item.flavour}
							turn={item.turn}
							className={styles.tumble}
						/>
					</Spot>
				) : (
					<Spot
						key={`${item.kind}-${item.x}-${item.y}`}
						at={item}
						className={styles.doodleSpot}
					>
						<Doodle
							kind={item.kind}
							className={styles.doodle}
							style={vars({ "--tint": `var(--${item.flavour}-text)` })}
						/>
					</Spot>
				),
			)}
		</Scatter>
	);
}

function obstacles(page: HTMLElement): DOMRect[] {
	const boxes: DOMRect[] = [];
	for (const element of page.querySelectorAll("[data-clear]"))
		boxes.push(element.getBoundingClientRect());
	// The text outside the marked elements, whose boxes already hold theirs, and outside the layers.
	const walker = document.createTreeWalker(
		page,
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

/** Hides each scattered thing that would overlap text or a marked drawing (`data-clear`), once
 *  the page is laid out and again when its width changes or the web fonts reflow its text; then
 *  shows the layers. */
export function useClearance(root: RefObject<HTMLElement | null>) {
	useEffect(() => {
		const page = root.current;
		if (!page) throw new Error("the clearance check has no page");
		let frame = 0;
		// Every measure comes before any change, so the page is laid out once per check. A clash
		// only hides a spot (visibility), so a hidden spot still measures where it is.
		const check = () => {
			const spots = [...page.querySelectorAll<HTMLElement>("[data-spot]")];
			const boxes = obstacles(page);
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
			for (const layer of page.querySelectorAll<HTMLElement>("[data-doodles]"))
				layer.dataset.ready = "";
		};
		const schedule = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(check);
		};
		// Only the width moves anything; a phone's toolbar sliding away resizes the window too.
		let width = window.innerWidth;
		const resized = () => {
			if (window.innerWidth === width) return;
			width = window.innerWidth;
			schedule();
		};
		schedule();
		document.fonts.ready.then(schedule);
		window.addEventListener("resize", resized);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("resize", resized);
		};
	}, [root]);
}
