import { LINKS } from "../data/links";
import { type Flavour, flavour } from "../lib/flavour";
import { Doodles, type Scatterable } from "./Doodles";
import { RecipeCard } from "./RecipeCard";
import styles from "./Writing.module.css";

const DOODLES: Scatterable[] = [
	{
		kind: "pizza",
		flavour: "strawberry",
		x: "88%",
		y: "22%",
		phone: { x: "82%", y: "20px" },
	},
	{ kind: "swirl", flavour: "lavender", x: "7%", y: "26%" },
	{ kind: "chocolate", flavour: "apricot", x: "90%", y: "84%" },
	{ kind: "sprinkle", flavour: "lemon", turn: 18, x: "12%", y: "74%" },
	{ kind: "sprinkle", flavour: "blueberry", turn: 62, x: "94%", y: "60%" },
	{
		kind: "sprinkle",
		flavour: "strawberry",
		turn: -40,
		x: "47%",
		y: "8%",
		phone: { x: "24%", y: "34px" },
	},
];

export interface Post {
	/** The post's page is /writing/<slug>/. */
	slug: string;
	title: string;
	/** As shown, such as "Oct 2026". */
	date: string;
	minutes: number;
	flavour: Flavour;
}

/** From the kitchen: the writing, newest first, or while there's none yet, a notebook page with
 *  the first recipe being written and blank recipe cards waiting on it. */
export function Writing(props: { posts: Post[] }) {
	const empty = props.posts.length === 0;
	return (
		<section
			id="writing"
			class={styles.section}
			aria-labelledby="writing-title"
		>
			<Doodles items={DOODLES} />
			<div class={["column", styles.inner]}>
				<div class={styles.head}>
					<p class={["label", styles.label]}>FROM THE KITCHEN</p>
					<h2 id="writing-title" class="display-l">
						{empty ? "Things I'll write down" : "Things I wrote down"}
					</h2>
				</div>
				{empty ? <Notebook /> : <List posts={props.posts} />}
			</div>
		</section>
	);
}

export interface ListProps {
	posts: Post[];
}

/** The writing as rows: each post's flavour, date, title and reading time. */
export function List(props: ListProps) {
	return (
		<ul class={styles.list}>
			{props.posts.map((post) => (
				<li>
					<a href={`/writing/${post.slug}/`}>
						<span
							class={styles.dot}
							style={flavour(post.flavour)}
							aria-hidden="true"
						/>
						<span class={styles.date}>{post.date}</span>
						<span class="title">{post.title}</span>
						<span class={styles.read}>{post.minutes} min</span>
					</a>
				</li>
			))}
		</ul>
	);
}

const Pencil = (props: { class: string }) => (
	<svg class={props.class} viewBox="-2 -2 136 32" aria-hidden="true">
		<g stroke="var(--line-art)" stroke-width="3" stroke-linejoin="round">
			<path
				d="M116 4h7a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6h-7z"
				fill="var(--strawberry)"
			/>
			<path d="M105 4h11v20h-11z" fill="var(--lavender)" />
			<path d="M31 4h74v20H31z" fill="var(--lemon)" />
			<path d="M31 4 3 14l28 10z" fill="#ffe6cf" />
		</g>
		<path d="M11 11.1 3 14l8 2.9z" fill="var(--cocoa)" />
	</svg>
);

const Blank = (props: { class: string; tint: Flavour; hand?: string }) => (
	<RecipeCard flavour={props.tint} class={[styles.blank, props.class]}>
		{props.hand && <span class={styles.cardHand}>{props.hand}</span>}
		<span class={styles.lines}>
			<i />
			<i />
			<i />
		</span>
	</RecipeCard>
);

/** The empty notebook: the first recipe being written, and blank recipe cards waiting on it. */
export function Notebook() {
	return (
		<div class={styles.notebook}>
			<div class={styles.row}>
				<span class={styles.dot} style={flavour("lemon")} aria-hidden="true" />
				<span class={styles.soon}>soon</span>
				<span class={styles.handLine}>
					<span>testing the first recipe…</span>
					<Pencil class={styles.pencil} />
				</span>
			</div>
			<div class={[styles.row, styles.second]} aria-hidden="true">
				<span class={styles.dot} style={flavour("blueberry")} />
			</div>
			<div class={[styles.row, styles.third]} aria-hidden="true">
				<span class={styles.dot} style={flavour("lavender")} />
			</div>
			<div class={styles.stack} aria-hidden="true" data-clear>
				<Blank class={styles.back} tint="lavender" />
				<Blank class={styles.middle} tint="blueberry" />
				<Blank class={styles.front} tint="lemon" hand="Recipe no. 1" />
			</div>
			<p class={styles.follow}>
				I'll share it on <a href={LINKS.bluesky}>Bluesky</a> and{" "}
				<a href={LINKS.mastodon} rel="me">
					Mastodon
				</a>{" "}
				when it's ready.
			</p>
		</div>
	);
}
