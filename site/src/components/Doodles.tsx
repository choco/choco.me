import type { JSX } from "@solidjs/web";
import type { Flavour } from "../lib/flavour";
import styles from "./Doodles.module.css";
import { Doodle, type DoodleKind } from "./icons";

/** Where a scattered thing sits: across in percent of its layer, down in any length. On phones it
 *  sits at `phone`, or isn't drawn when that's left out. */
export interface Placed {
	x: string;
	y: string;
	phone?: { x: string; y: string };
}

export interface ClearedProps {
	class?: string;
	style?: JSX.CSSProperties;
	children: JSX.Element;
}

/** A box whose scattered things go through the clearance check (`<choco-clearance>`), which keeps
 *  them hidden until it has run, so none is ever seen on top of text. */
export function Cleared(props: ClearedProps) {
	return (
		<choco-clearance class={[styles.cleared, props.class]} style={props.style}>
			{props.children}
		</choco-clearance>
	);
}

/** A layer of things scattered behind a section's content, hidden until the clearance check of
 *  the `Cleared` box it's in has run. */
export function Scatter(props: { class?: string; children: JSX.Element }) {
	return (
		<div class={[styles.layer, props.class]} aria-hidden="true" data-doodles>
			{props.children}
		</div>
	);
}

/** One scattered thing's spot in a `Scatter`. Its `class` sizes it and gives its reach:
 *  `--reach-x`, `--reach-up` and `--reach-down`, how far its motion carries it past the spot, which
 *  the clearance check keeps clear too. */
export function Spot(props: {
	at: Placed;
	class: string;
	children: JSX.Element;
}) {
	return (
		<span
			class={[styles.spot, props.class]}
			style={{
				"--x": props.at.x,
				"--y": props.at.y,
				...(props.at.phone && {
					"--phone-x": props.at.phone.x,
					"--phone-y": props.at.phone.y,
				}),
			}}
			data-spot
			data-phone={!!props.at.phone}
		>
			{props.children}
		</span>
	);
}

/** A sprinkle filling its spot, in a flavour and turned, moved by `class`'s animation. */
export function Sprinkle(props: {
	flavour: Flavour;
	turn: number;
	class: string;
	style?: JSX.CSSProperties;
}) {
	return (
		<span
			class={[styles.sprinkle, props.class]}
			style={{
				"--tint": `var(--${props.flavour})`,
				"--turn": `${props.turn}deg`,
				...props.style,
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
export function Doodles(props: DoodlesProps) {
	return (
		<Scatter>
			{props.items.map((item) =>
				item.kind === "sprinkle" ? (
					<Spot at={item} class={styles.sprinkleSpot}>
						<Sprinkle
							flavour={item.flavour}
							turn={item.turn}
							class={styles.tumble}
						/>
					</Spot>
				) : (
					<Spot at={item} class={styles.doodleSpot}>
						<Doodle
							kind={item.kind}
							class={styles.doodle}
							style={{ "--tint": `var(--${item.flavour}-text)` }}
						/>
					</Spot>
				),
			)}
		</Scatter>
	);
}
