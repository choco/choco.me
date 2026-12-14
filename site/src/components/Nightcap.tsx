import type { JSX } from "@solidjs/web";
import { type Placed, Scatter, Spot } from "./Doodles";
import { GitHubIcon, MOON, MoonIcon } from "./icons";
import styles from "./Nightcap.module.css";
import { Scene } from "./Scene";
import { Section } from "./Section";

const MARKS: Record<"moon" | "star" | "sparkle", () => JSX.Element> = {
	moon: () => <path d={MOON} />,
	star: () => (
		<path d="M12 3.5l2.2 5.3 5.6.5-4.3 3.7 1.3 5.5L12 15.6l-4.8 2.9 1.3-5.5L4.2 9.3l5.6-.5z" />
	),
	sparkle: () => <path d="M12 3v5M12 16v5M3 12h5M16 12h5" />,
};

// Nightcap's own doodles in its band: moons, stars and sparkles, twinkling.
const STARS: (Placed & { kind: keyof typeof MARKS; gold?: boolean })[] = [
	{ kind: "moon", x: "4%", y: "14%" },
	{
		kind: "star",
		x: "5%",
		y: "86%",
		gold: true,
		phone: { x: "84%", y: "36px" },
	},
	{ kind: "sparkle", x: "47%", y: "8%" },
	{ kind: "moon", x: "93%", y: "72%", gold: true },
	{ kind: "sparkle", x: "95%", y: "16%" },
	{
		kind: "star",
		x: "55%",
		y: "90%",
		phone: { x: "46%", y: "calc(100% - 60px)" },
	},
];

/** Nightcap, the last praline, unwrapped: its own band in Nightcap's design system, framed by
 *  choco.me's scalloped edges, following the page's light or dark. */
export function Nightcap() {
	return (
		<Section
			id="nightcap"
			class="nightcap-scope"
			aria-labelledby="nightcap-title"
		>
			<Scatter>
				{STARS.map((star) => (
					<Spot at={star} class={styles.starSpot}>
						<svg
							aria-hidden="true"
							class={[styles.star, { [styles.gold]: star.gold }]}
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							{MARKS[star.kind]()}
						</svg>
					</Spot>
				))}
			</Scatter>
			<div class={["column", styles.inner]}>
				<div class={styles.text}>
					<p class={["label", styles.label]}>FOR MAC · FREE AND OPEN SOURCE</p>
					<h2 id="nightcap-title" class={["display-l", styles.title]}>
						Night Shift, made yours.
					</h2>
					<p class={["lead", styles.lead]}>
						Nightcap switches Night Shift off while the apps and websites you
						choose are in front, and gives it back when you leave them.
					</p>
					<div class={styles.actions}>
						<a
							class={[styles.button, styles.primary]}
							href="https://nightcap.choco.me"
							data-clear
						>
							<MoonIcon />
							Get Nightcap
						</a>
						<a
							class={[styles.button, styles.secondary]}
							href="https://github.com/choco/Nightcap"
							data-clear
						>
							<GitHubIcon />
							View on GitHub
						</a>
					</div>
					<span class={["small", styles.requirements]}>
						macOS 15 or later, Apple silicon
					</span>
				</div>
				<div class={styles.sceneColumn}>
					<Scene />
				</div>
			</div>
		</Section>
	);
}
