import { NOTES } from "../data/notes";
import type { Flavour } from "../lib/flavour";
import { Button } from "./Button";
import { CocoaArt } from "./CocoaArt";
import { type Placed, Scatter, Spot, Sprinkle } from "./Doodles";
import styles from "./Footer.module.css";
import { Doodle } from "./icons";
import { Marshmallows } from "./Marshmallows";
import { Note } from "./Note";
import { ThemeSwitch } from "./ThemeSwitch";

// Sprinkles sinking slowly through the cocoa, in the margins; three stay on phones.
const SINKERS: (Placed & { flavour: Flavour; turn: number; delay: number })[] =
	[
		{ x: "4%", y: "20%", flavour: "lemon", turn: 30, delay: 0 },
		{ x: "10%", y: "62%", flavour: "lavender", turn: -50, delay: -3 },
		{
			x: "15%",
			y: "86%",
			flavour: "pistachio",
			turn: 70,
			delay: -6,
			phone: { x: "9%", y: "57%" },
		},
		{ x: "66%", y: "14%", flavour: "strawberry", turn: -20, delay: -9 },
		{
			x: "74%",
			y: "68%",
			flavour: "blueberry",
			turn: 45,
			delay: -2,
			phone: { x: "84%", y: "60%" },
		},
		{
			x: "83%",
			y: "34%",
			flavour: "apricot",
			turn: -65,
			delay: -5,
			phone: { x: "86%", y: "36%" },
		},
		{ x: "90%", y: "80%", flavour: "strawberry", turn: 15, delay: -8 },
		{ x: "96%", y: "22%", flavour: "lemon", turn: -35, delay: -11 },
	];

export interface FooterProps {
	class?: string;
}

/** The hot cocoa at the bottom of every page: the next praline still cooling, an invitation to
 *  sponsor with marshmallows saving a seat, and the copyright, the appearance switch and the
 *  sign-off. */
export function Footer(props: FooterProps) {
	return (
		<footer class={[styles.footer, props.class]}>
			<div class={styles.surface}>
				<CocoaArt />
				<Note
					flavour="strawberry"
					arrow="rotate(95deg)"
					class={styles.note}
					lines={NOTES.careful}
				/>
			</div>
			<div class={styles.cocoa}>
				<Scatter>
					{SINKERS.map((sinker) => (
						<Spot at={sinker} class={styles.sinkerSpot}>
							<Sprinkle
								flavour={sinker.flavour}
								turn={sinker.turn}
								class={styles.sinker}
								style={{ "animation-delay": `${sinker.delay}s` }}
							/>
						</Spot>
					))}
				</Scatter>
				<div class={["column", styles.inner]}>
					<div class={styles.sponsor}>
						<div class={styles.sponsorText}>
							<p class={styles.sign}>The next praline is still cooling.</p>
							<p class={["body", styles.copy]}>
								If you enjoy my apps and articles, any support is much
								appreciated.
							</p>
							<Button
								variant="flavour"
								class={styles.cta}
								href="https://github.com/sponsors/choco"
								data-clear
							>
								<Doodle kind="heart" />
								Sponsor on GitHub
							</Button>
						</div>
						<Marshmallows class={styles.marshmallows} />
					</div>
					<div class={styles.meta}>
						<span class={["small", styles.copyright]}>
							© <choco-year>{new Date().getFullYear()}</choco-year> Enrico
							Ghirardi
							<span class={styles.metaDot}> · </span>
							<span class={styles.made}>
								made with{" "}
								<Doodle
									kind="chocolate"
									class={[styles.madeIcon, styles.chocolate]}
									label="chocolate"
								/>{" "}
								and{" "}
								<Doodle
									kind="heart"
									class={[styles.madeIcon, styles.love]}
									label="love"
								/>
							</span>
						</span>
						<ThemeSwitch />
					</div>
					<p class={styles.cowboy}>see you, space cowboy...</p>
				</div>
			</div>
		</footer>
	);
}
