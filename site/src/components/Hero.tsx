import { NOTES } from "../data/notes";
import { POSTS } from "../data/posts";
import { Box } from "./Box";
import { Doodles, type Scatterable } from "./Doodles";
import styles from "./Hero.module.css";
import { Mascot } from "./Mascot";
import { Note } from "./Note";
import { RecipeCard } from "./RecipeCard";
import { Socials } from "./Socials";

const DOODLES: Scatterable[] = [
	{ kind: "heart", flavour: "strawberry", x: "4%", y: "12%" },
	{ kind: "swirl", flavour: "blueberry", x: "6%", y: "76%" },
	{ kind: "daisy", flavour: "pistachio", x: "48%", y: "6%" },
	{
		kind: "squiggle",
		flavour: "lavender",
		x: "93%",
		y: "14%",
		phone: { x: "80%", y: "30px" },
	},
	{
		kind: "pizza",
		flavour: "apricot",
		x: "12%",
		y: "52%",
		phone: { x: "78%", y: "150px" },
	},
	{ kind: "sprinkle", flavour: "lemon", turn: -40, x: "2%", y: "44%" },
	{
		kind: "sprinkle",
		flavour: "lavender",
		turn: 18,
		x: "16%",
		y: "6%",
		phone: { x: "56%", y: "26px" },
	},
	{
		kind: "sprinkle",
		flavour: "strawberry",
		turn: 62,
		x: "64%",
		y: "90%",
		phone: { x: "62%", y: "calc(100% - 50px)" },
	},
	{ kind: "sprinkle", flavour: "blueberry", turn: -40, x: "95%", y: "84%" },
];

/** The hello: Enrico's introduction and links, beside the box of pralines with one left, the
 *  chocolate bar who ate the rest, and the recipe card that leads to the writing. */
export function Hero() {
	return (
		<>
			<section class={styles.hero}>
				<Doodles items={DOODLES} />
				<div class={["column", styles.inner]}>
					<div class={styles.text}>
						<p class={["label", styles.label]}>
							MADE IN ITALY · LIVING IN ZURICH
						</p>
						<h1 class={["display-xl", styles.title]}>
							<span class={styles.hi}>Hi, I'm</span>{" "}
							<span class={styles.name}>Enrico</span>
						</h1>
						<p class={["lead", styles.intro]}>
							Software engineer who loves UI design and illustration, and
							breaking into things. I cook, and I never say no to pizza or
							chocolate.
						</p>
						<Socials />
					</div>

					<div class={styles.boxColumn}>
						<Note
							flavour="pistachio"
							arrow="rotate(188deg)"
							arrowFirst
							class={styles.tryNote}
							lines={NOTES.tryOne}
						/>
						<RecipeCard
							href="#writing"
							flavour="lemon"
							band={24}
							class={styles.tucked}
							data-clear
						>
							<span class={styles.tuckedBody}>
								<span class={styles.tuckedTitle}>Writing</span>
								<span class={styles.tuckedMeta}>
									{POSTS.length === 0
										? "first one soon"
										: `${POSTS.length} ${POSTS.length === 1 ? "recipe" : "recipes"} inside`}
								</span>
							</span>
						</RecipeCard>
						<Box />
						<Mascot class={styles.mascot} />
						<Note
							flavour="strawberry"
							arrow="rotate(30deg)"
							class={styles.caption}
							lines={NOTES.wasntMe}
						/>
					</div>
				</div>
			</section>
			<div class={["column", styles.handoff]}>
				<Note
					flavour="lavender"
					arrow="scaleX(-1) rotate(110deg)"
					arrowFirst
					class={styles.unwrapped}
					lines={NOTES.unwrapped}
				/>
			</div>
		</>
	);
}
