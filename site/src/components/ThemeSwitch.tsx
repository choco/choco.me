import type { JSX } from "@solidjs/web";
import type { Choice } from "../lib/theme";
import { MOON } from "./icons";
import styles from "./ThemeSwitch.module.css";

const CHOICES: { choice: Choice; label: string; icon: () => JSX.Element }[] = [
	{
		choice: "system",
		label: "Match the system",
		icon: () => (
			<>
				<circle cx="12" cy="12" r="8" />
				<path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
			</>
		),
	},
	{
		choice: "light",
		label: "Light",
		icon: () => (
			<>
				<circle cx="12" cy="12" r="4.2" />
				<path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" />
			</>
		),
	},
	{ choice: "dark", label: "Dark", icon: () => <path d={MOON} /> },
];

/** The footer's appearance switch: match the system, or keep the page light or dark. The choice
 *  is remembered, and each page applies it before its first paint (src/layouts/Base.astro). The page
 *  arrives showing the system's, since only the visitor's browser knows theirs, and
 *  `<choco-theme-switch>` shows theirs. */
export function ThemeSwitch() {
	return (
		<choco-theme-switch
			class={styles.switch}
			role="group"
			aria-label="Appearance"
			data-clear
		>
			{CHOICES.map((option) => (
				<button
					type="button"
					aria-label={option.label}
					aria-pressed={option.choice === "system" ? "true" : "false"}
					data-choice={option.choice}
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.7"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						{option.icon()}
					</svg>
				</button>
			))}
		</choco-theme-switch>
	);
}
