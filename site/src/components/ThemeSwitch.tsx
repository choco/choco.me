import { type ReactNode, useEffect, useState } from "react";
import { THEME_KEY } from "../lib/theme";
import { MOON } from "./icons";
import styles from "./ThemeSwitch.module.css";

type Choice = "system" | "light" | "dark";

/** Points the browser's chrome at a choice. Each page has a theme-color for each appearance
 *  (plugins/design.ts): a light or dark choice turns on that one and off the other, and the
 *  system's hands both back to their media queries. */
function tintChrome(choice: Choice) {
	for (const meta of document.querySelectorAll<HTMLMetaElement>(
		'meta[name="theme-color"]',
	)) {
		const scheme = meta.dataset.scheme;
		meta.media =
			choice === "system"
				? `(prefers-color-scheme: ${scheme})`
				: choice === scheme
					? "all"
					: "not all";
	}
}

const CHOICES: { choice: Choice; label: string; icon: ReactNode }[] = [
	{
		choice: "system",
		label: "Match the system",
		icon: (
			<>
				<circle cx="12" cy="12" r="8" />
				<path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
			</>
		),
	},
	{
		choice: "light",
		label: "Light",
		icon: (
			<>
				<circle cx="12" cy="12" r="4.2" />
				<path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" />
			</>
		),
	},
	{ choice: "dark", label: "Dark", icon: <path d={MOON} /> },
];

/** The footer's appearance switch: match the system, or keep the page light or dark. The choice
 *  is remembered, and each page applies it before its first paint (see plugins/design.ts). */
export function ThemeSwitch() {
	// The server can't know the visitor's choice, so the page hydrates as "system" and then reads it.
	const [choice, setChoice] = useState<Choice>("system");
	useEffect(() => {
		const saved = document.documentElement.dataset.theme;
		if (saved === "light" || saved === "dark") {
			setChoice(saved);
			tintChrome(saved);
		}
	}, []);

	const choose = (next: Choice) => {
		setChoice(next);
		if (next === "system") delete document.documentElement.dataset.theme;
		else document.documentElement.dataset.theme = next;
		tintChrome(next);
		// Storage can be refused (blocked site data); the choice still holds for this visit.
		try {
			if (next === "system") localStorage.removeItem(THEME_KEY);
			else localStorage.setItem(THEME_KEY, next);
		} catch {}
	};

	return (
		<fieldset className={styles.switch} aria-label="Appearance" data-clear>
			{CHOICES.map((option) => (
				<button
					key={option.choice}
					type="button"
					aria-label={option.label}
					aria-pressed={choice === option.choice}
					onClick={() => choose(option.choice)}
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.7"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						{option.icon}
					</svg>
				</button>
			))}
		</fieldset>
	);
}
