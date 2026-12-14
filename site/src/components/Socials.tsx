import type { JSX } from "@solidjs/web";
import { LINKS } from "../data/links";
import { type Flavour, flavour } from "../lib/flavour";
import {
	BlueskyIcon,
	GitHubIcon,
	LinkedInIcon,
	MailIcon,
	MastodonIcon,
} from "./icons";
import styles from "./Socials.module.css";

const SOCIALS: {
	label: string;
	href: string;
	flavour: Flavour;
	icon: () => JSX.Element;
	me?: boolean;
}[] = [
	{
		label: "Email hello@choco.me",
		href: LINKS.email,
		flavour: "apricot",
		icon: () => <MailIcon />,
	},
	{
		label: "Bluesky",
		href: LINKS.bluesky,
		flavour: "blueberry",
		icon: () => <BlueskyIcon />,
	},
	{
		label: "Mastodon",
		href: LINKS.mastodon,
		flavour: "lavender",
		icon: () => <MastodonIcon />,
		me: true,
	},
	{
		label: "GitHub",
		href: LINKS.github,
		flavour: "pistachio",
		icon: () => <GitHubIcon />,
	},
	{
		label: "LinkedIn",
		href: LINKS.linkedin,
		flavour: "lemon",
		icon: () => <LinkedInIcon class={styles.linkedin} />,
	},
];

/** Where Enrico is elsewhere: a round link for each, on its own flavour. */
export function Socials() {
	return (
		<nav class={styles.socials} aria-label="Elsewhere" data-clear>
			{SOCIALS.map((social) => (
				<a
					class={styles.social}
					style={flavour(social.flavour)}
					href={social.href}
					rel={social.me ? "me" : undefined}
					aria-label={social.label}
				>
					{social.icon()}
				</a>
			))}
		</nav>
	);
}
