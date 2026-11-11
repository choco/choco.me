import type { SVGProps } from "react";
import { cx } from "../lib/cx";
import { vars } from "../lib/vars";
import styles from "./Marshmallows.module.css";

const VIEW_BOX = "-44 -70 156 124";
const SEAT = "translate(70 12) rotate(12) scale(0.82)";
// Where the pink one's face sits on it.
const FACE = "rotate(-16) translate(0 3)";

const BUBBLES = [
	{ cx: 10, cy: -30, r: 4 },
	{ cx: 18, cy: -46, r: 3 },
	{ cx: 8, cy: -60, r: 2.2 },
];

// Three strokes of blush under each eye.
const BLUSH =
	"M-21 25.5l1.8-3.4M-17.6 25.5l1.8-3.4M-14.2 25.5l1.8-3.4M12.4 25.5l1.8-3.4M15.8 25.5l1.8-3.4M19.2 25.5l1.8-3.4";

/** A marshmallow's side and top, about the middle of its top, drawn in the lines it's given. */
function Body({
	side,
	top,
	...lines
}: { side: string; top: string } & SVGProps<SVGGElement>) {
	return (
		<g strokeWidth="2.2" {...lines}>
			<path
				d="M-30 0C-31.8 12.5-31.8 25-29.5 36A29.5 10.5 0 0 0 29.5 36C31.8 25 31.8 12.5 30 0"
				fill={side}
			/>
			<ellipse rx="30" ry="11" fill={top} />
		</g>
	);
}

const Eyes = () => (
	<>
		<circle cx="-10" cy="17" r="3" fill="var(--cocoa)" />
		<circle cx="10" cy="17" r="3" fill="var(--cocoa)" />
		<circle cx="-11.1" cy="15.9" r="1.05" fill="#ffffff" />
		<circle cx="8.9" cy="15.9" r="1.05" fill="#ffffff" />
	</>
);

/** A pink marshmallow asleep in the hot cocoa, bubbles rising, beside a dashed empty seat. While a
 *  link beside it is hovered or focused, the pink one wakes up and a vanilla one drops into the
 *  seat with a grin. Each bubble, each face, the seat and the vanilla one is an <svg> of its own,
 *  with the drawing's viewBox:
 *  WebKit moves an <svg> on its compositor, but an element inside one on its main thread,
 *  restyling the whole page with it every frame. */
export function Marshmallows({ className }: { className: string }) {
	return (
		<div
			className={cx(styles.marshmallows, className)}
			role="img"
			aria-label="A pink marshmallow asleep in the hot cocoa, with a dashed empty seat beside it"
		>
			{BUBBLES.map((bubble, i) => (
				<svg
					key={bubble.cy}
					className={styles.bubble}
					style={vars({
						"--cx": `${bubble.cx}`,
						"--cy": `${bubble.cy}`,
						"--i": `${i}`,
					})}
					viewBox={VIEW_BOX}
					aria-hidden="true"
				>
					<circle
						{...bubble}
						fill="none"
						stroke="var(--milk)"
						strokeWidth="2"
					/>
				</svg>
			))}
			<svg viewBox={VIEW_BOX} aria-hidden="true">
				<g transform="rotate(-16)">
					<Body
						side="#ffd3de"
						top="#ffecf1"
						stroke="var(--line-art)"
						strokeLinejoin="round"
					/>
					<path
						d={BLUSH}
						transform="translate(0 3)"
						fill="none"
						stroke="#f08aa3"
						strokeWidth="1.5"
						strokeLinecap="round"
					/>
				</g>
			</svg>
			<svg className={styles.asleep} viewBox={VIEW_BOX} aria-hidden="true">
				<g transform={FACE}>
					<path
						d="M-13 16.5q3 2.8 6 0M7 16.5q3 2.8 6 0"
						fill="none"
						stroke="var(--cocoa)"
						strokeWidth="2"
						strokeLinecap="round"
					/>
					<circle
						cx="0"
						cy="23"
						r="1.7"
						fill="none"
						stroke="var(--cocoa)"
						strokeWidth="1.6"
					/>
				</g>
			</svg>
			<svg className={styles.awake} viewBox={VIEW_BOX} aria-hidden="true">
				<g transform={FACE}>
					<Eyes />
					<path
						d="M-3.6 21.4q3.6 3.6 7.2 0"
						fill="none"
						stroke="var(--cocoa)"
						strokeWidth="1.8"
						strokeLinecap="round"
					/>
				</g>
			</svg>
			<svg className={styles.seat} viewBox={VIEW_BOX} aria-hidden="true">
				<g transform={SEAT}>
					<Body
						side="none"
						top="none"
						stroke="var(--milk)"
						strokeDasharray="5 6"
						strokeLinecap="round"
					/>
				</g>
			</svg>
			<svg className={styles.friend} viewBox={VIEW_BOX} aria-hidden="true">
				<g transform={SEAT}>
					<Body
						side="#fff0d6"
						top="#fffaf0"
						stroke="var(--line-art)"
						strokeLinejoin="round"
					/>
					<g transform="translate(0 3)">
						<path
							d={BLUSH}
							fill="none"
							stroke="#f3a08c"
							strokeWidth="1.5"
							strokeLinecap="round"
						/>
						<Eyes />
						<path
							d="M-4.2 20.6h8.4q0 5.2-4.2 5.2t-4.2-5.2z"
							fill="#e0607e"
							stroke="var(--cocoa)"
							strokeWidth="1.6"
							strokeLinejoin="round"
						/>
						<path
							d="M-2.4 24.4q2.4-1.6 4.8 0"
							fill="none"
							stroke="#ffb3c4"
							strokeWidth="1.4"
							strokeLinecap="round"
						/>
					</g>
				</g>
			</svg>
		</div>
	);
}
