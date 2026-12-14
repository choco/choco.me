import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

type SvgProps = JSX.SvgSVGAttributes<SVGSVGElement>;

/** The design system's line doodles, on their 32 grid, drawn in `currentColor`. */
const DOODLES = {
	heart: () => (
		<path d="M16 26s-9.5-5.6-9.5-12.2A5.2 5.2 0 0 1 16 10.8a5.2 5.2 0 0 1 9.5 3C25.5 20.4 16 26 16 26z" />
	),
	swirl: () => (
		<path d="M6 13a10 10 0 0 1 20 0a8 8 0 0 1-16 0a6 6 0 0 1 12 0a4 4 0 0 1-8 0a2 2 0 0 1 4 0" />
	),
	daisy: () => (
		<>
			<circle cx="16" cy="16" r="3" />
			<circle cx="16" cy="7.5" r="3.6" />
			<circle cx="24.1" cy="13.4" r="3.6" />
			<circle cx="21" cy="22.9" r="3.6" />
			<circle cx="11" cy="22.9" r="3.6" />
			<circle cx="7.9" cy="13.4" r="3.6" />
		</>
	),
	squiggle: () => (
		<path d="M3 16c2.2-4.4 4.3-4.4 6.5 0s4.3 4.4 6.5 0 4.3-4.4 6.5 0 4.3 4.4 6.5 0" />
	),
	pizza: () => (
		<g transform="rotate(-14 16 16)">
			<path d="M4.5 8.5Q16 2.5 27.5 8.5L16.9 28Q16 29.4 15.1 28ZM6.8 12.6Q16 7.6 25.2 12.6" />
			<g fill="currentColor" stroke="none">
				<circle cx="12.6" cy="16.8" r="2.1" />
				<circle cx="19.2" cy="16.4" r="1.8" />
				<circle cx="15.9" cy="22.4" r="1.6" />
			</g>
		</g>
	),
	chocolate: () => (
		<g transform="rotate(-12 16 16)">
			<path d="M8 7a3 3 0 0 1 3-3h7.2a3.6 3.6 0 0 0 5.8 4.4V25a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" />
			<path d="M16 4.5v23M8.5 12.2h15M8.5 20h15" />
		</g>
	),
	arrow: () => (
		<path d="M4 27c2.6-1.6 4.2-5 5.4-8.6 1.4-4.2 4.6-6.6 7.6-5.4 2.6 1 2.4 4.6-.4 5-3.2.4-3.6-3.8-.6-7.2 2.4-2.8 6.4-4.4 11-4.6M23.2 3.2l4.8 3-3.2 4.6" />
	),
} satisfies Record<string, () => JSX.Element>;

export type DoodleKind = keyof typeof DOODLES;

export type DoodleProps = {
	kind: DoodleKind;
	/** What the doodle stands for, when it stands in for a word; without one it's decoration. */
	label?: string;
} & SvgProps;

export function Doodle(props: DoodleProps) {
	const svg = omit(props, "kind", "label");
	return (
		<svg
			viewBox="0 0 32 32"
			fill="none"
			stroke="currentColor"
			stroke-width="2.5"
			stroke-linecap="round"
			stroke-linejoin="round"
			role={props.label ? "img" : undefined}
			aria-label={props.label}
			aria-hidden={props.label ? undefined : "true"}
			{...svg}
		>
			{DOODLES[props.kind]()}
		</svg>
	);
}

/** Nightcap's crescent, on a 24 grid. */
export const MOON = "M20 14.6A8.6 8.6 0 1 1 9.4 4.1a6.7 6.7 0 0 0 10.6 10.5z";

export const MoonIcon = (props: SvgProps) => (
	<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
		<path d={MOON} />
	</svg>
);

// Simple Icons (CC0), unchanged.
export const GitHubIcon = (props: SvgProps) => (
	<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
		<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
	</svg>
);

export const BlueskyIcon = (props: SvgProps) => (
	<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
		<path d="M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026" />
	</svg>
);

export const MastodonIcon = (props: SvgProps) => (
	<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
		<path d="M23.268 5.313c-.35-2.578-2.617-4.61-5.304-5.004C17.51.242 15.792 0 11.813 0h-.03c-3.98 0-4.835.242-5.288.309C3.882.692 1.496 2.518.917 5.127.64 6.412.61 7.837.661 9.143c.074 1.874.088 3.745.26 5.611.118 1.24.325 2.47.62 3.68.55 2.237 2.777 4.098 4.96 4.857 2.336.792 4.849.923 7.256.38.265-.061.527-.132.786-.213.585-.184 1.27-.39 1.774-.753a.057.057 0 0 0 .023-.043v-1.809a.052.052 0 0 0-.02-.041.053.053 0 0 0-.046-.01 20.282 20.282 0 0 1-4.709.545c-2.73 0-3.463-1.284-3.674-1.818a5.593 5.593 0 0 1-.319-1.433.053.053 0 0 1 .066-.054c1.517.363 3.072.546 4.632.546.376 0 .75 0 1.125-.01 1.57-.044 3.224-.124 4.768-.422.038-.008.077-.015.11-.024 2.435-.464 4.753-1.92 4.989-5.604.008-.145.03-1.52.03-1.67.002-.512.167-3.63-.024-5.545zm-3.748 9.195h-2.561V8.29c0-1.309-.55-1.976-1.67-1.976-1.23 0-1.846.79-1.846 2.35v3.403h-2.546V8.663c0-1.56-.617-2.35-1.848-2.35-1.112 0-1.668.668-1.67 1.977v6.218H4.822V8.102c0-1.31.337-2.35 1.011-3.12.696-.77 1.608-1.164 2.74-1.164 1.311 0 2.302.5 2.962 1.498l.638 1.06.638-1.06c.66-.999 1.65-1.498 2.96-1.498 1.13 0 2.043.395 2.74 1.164.675.77 1.012 1.81 1.012 3.12z" />
	</svg>
);

// Bootstrap Icons (MIT), unchanged: Simple Icons dropped LinkedIn's mark.
export const LinkedInIcon = (props: SvgProps) => (
	<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" {...props}>
		<path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z" />
	</svg>
);

// Drawn to sit with the marks above; its flap is cut out in the button's flavour.
export const MailIcon = (props: SvgProps) => (
	<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
		<path d="M2 6.5A2.5 2.5 0 0 1 4.5 4h15A2.5 2.5 0 0 1 22 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 17.5z" />
		<path
			d="M4 7.5l8 6 8-6"
			fill="none"
			stroke="var(--flavour)"
			stroke-width="2.2"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg>
);
