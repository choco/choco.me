// The choco.me components' types, from the site's source (pnpm --dir site bundle).
import type { default as h } from "@solidjs/h";
import type { JSX, render } from "@solidjs/web";

// components/Box
/** The box of pralines with one left: Nightcap, glowing in its cup and flying its flag, links to
 *  its section; the other cups hold what's left of the rest. The praline, its shadow and its flag
 *  each move in an <svg> of their own, stacked with one viewBox: WebKit moves an <svg> on its
 *  compositor, but an element inside one on its main thread, restyling the whole page with it
 *  every frame. */
export declare function Box(): JSX.Element;

// components/Button
export type ButtonProps = {
    variant: "primary" | "secondary" | "flavour";
} & JSX.AnchorHTMLAttributes<HTMLAnchorElement>;
/** The design system's button, as a link: `primary` in chocolate, `secondary` on the surface with
 *  a strong edge, or `flavour` in the `--flavour` it's set to, lemon by default. */
export declare function Button(props: ButtonProps): JSX.Element;

// lib/flavour
export type Flavour = "strawberry" | "apricot" | "lemon" | "pistachio" | "blueberry" | "lavender";
/** An inline style setting `--flavour` to a flavour's colour. */
export declare const flavour: (name: Flavour) => JSX.CSSProperties;

// components/icons
type SvgProps = JSX.SvgSVGAttributes<SVGSVGElement>;
/** The design system's line doodles, on their 32 grid, drawn in `currentColor`. */
declare const DOODLES: {
    heart: () => JSX.Element;
    swirl: () => JSX.Element;
    daisy: () => JSX.Element;
    squiggle: () => JSX.Element;
    pizza: () => JSX.Element;
    chocolate: () => JSX.Element;
    arrow: () => JSX.Element;
};
export type DoodleKind = keyof typeof DOODLES;
export type DoodleProps = {
    kind: DoodleKind;
    /** What the doodle stands for, when it stands in for a word; without one it's decoration. */
    label?: string;
} & SvgProps;
export declare function Doodle(props: DoodleProps): JSX.Element;
/** Nightcap's crescent, on a 24 grid. */
export declare const MOON = "M20 14.6A8.6 8.6 0 1 1 9.4 4.1a6.7 6.7 0 0 0 10.6 10.5z";
export declare const MoonIcon: (props: SvgProps) => JSX.Element;
export declare const GitHubIcon: (props: SvgProps) => JSX.Element;
export declare const BlueskyIcon: (props: SvgProps) => JSX.Element;
export declare const MastodonIcon: (props: SvgProps) => JSX.Element;
export declare const LinkedInIcon: (props: SvgProps) => JSX.Element;
export declare const MailIcon: (props: SvgProps) => JSX.Element;
export {};

// components/Doodles
/** Where a scattered thing sits: across in percent of its layer, down in any length. On phones it
 *  sits at `phone`, or isn't drawn when that's left out. */
export interface Placed {
    x: string;
    y: string;
    phone?: {
        x: string;
        y: string;
    };
}
export interface ClearedProps {
    class?: string;
    style?: JSX.CSSProperties;
    children: JSX.Element;
}
/** A box whose scattered things go through the clearance check (`<choco-clearance>`), which keeps
 *  them hidden until it has run, so none is ever seen on top of text. */
export declare function Cleared(props: ClearedProps): JSX.Element;
/** A layer of things scattered behind a section's content, hidden until the clearance check of
 *  the `Cleared` box it's in has run. */
export declare function Scatter(props: {
    class?: string;
    children: JSX.Element;
}): JSX.Element;
/** One scattered thing's spot in a `Scatter`. Its `class` sizes it and gives its reach:
 *  `--reach-x`, `--reach-up` and `--reach-down`, how far its motion carries it past the spot, which
 *  the clearance check keeps clear too. */
export declare function Spot(props: {
    at: Placed;
    class: string;
    children: JSX.Element;
}): JSX.Element;
/** A sprinkle filling its spot, in a flavour and turned, moved by `class`'s animation. */
export declare function Sprinkle(props: {
    flavour: Flavour;
    turn: number;
    class: string;
    style?: JSX.CSSProperties;
}): JSX.Element;
export type Scatterable = (Placed & {
    kind: DoodleKind;
    flavour: Flavour;
}) | (Placed & {
    kind: "sprinkle";
    flavour: Flavour;
    turn: number;
});
export interface DoodlesProps {
    items: Scatterable[];
}
/** The design system's line doodles and sprinkles, scattered behind a section. */
export declare function Doodles(props: DoodlesProps): JSX.Element;

// components/Footer
export interface FooterProps {
    class?: string;
}
/** The hot cocoa at the bottom of every page: the next praline still cooling, an invitation to
 *  sponsor with marshmallows saving a seat, and the copyright, the appearance switch and the
 *  sign-off. */
export declare function Footer(props: FooterProps): import("@solidjs/web").JSX.Element;

// components/Mascot
export interface MascotProps {
    class?: string;
    /** Standing straight instead of leaning to the right, as it does on the box. */
    upright?: boolean;
}
/** The chocolate bar in its salmon wrapper, leaning to its right unless it's upright: it blinks,
 *  waves, and its eyes follow the pointer (`<choco-mascot>`). The waving arm and the eyes are each
 *  an <svg> of their own, over the bar's and with its viewBox: WebKit moves an <svg> on its
 *  compositor, but an element inside one on its main thread, restyling the whole page with it
 *  every frame. */
export declare function Mascot(props: MascotProps): import("@solidjs/web").JSX.Element;

// components/Note
export interface NoteProps {
    flavour: "strawberry" | "pistachio" | "lavender";
    /** The arrow's turn, as a CSS transform. */
    arrow: string;
    arrowFirst?: boolean;
    class?: string;
    /** The note's words, from src/data/notes.ts. */
    lines: readonly string[];
}
/** A handwritten aside with the curly arrow, turned to point at its subject from the words. Its
 *  letters take over from the plain line once Shantell Sans has loaded (`<choco-note>`), since
 *  their edges fit that face alone. */
export declare function Note(props: NoteProps): import("@solidjs/web").JSX.Element;

// components/RecipeCard
export interface RecipeCardProps {
    href?: string;
    flavour: Flavour;
    band?: number;
    class?: JSX.ClassValue;
    style?: JSX.CSSProperties;
    children: JSX.Element;
    "data-clear"?: boolean;
}
/** A recipe card: white with a lined edge, and a band of scallops in its flavour across its top,
 *  `band` pixels tall a scallop. A link when it has an `href`. Its parent places it, positioned,
 *  and sizes it. */
export declare function RecipeCard(props: RecipeCardProps): JSX.Element;

// components/Section
export type SectionProps = JSX.HTMLAttributes<HTMLElement>;
/** A product's section: a full-bleed band in the product's own ground, edged top and bottom with
 *  paper-cup scallops. Its `class` scopes the product's design system to it. */
export declare function Section(props: SectionProps): JSX.Element;

// components/Socials
/** Where Enrico is elsewhere: a round link for each, on its own flavour. */
export declare function Socials(): JSX.Element;

// data/posts
export interface Post {
    slug: string;
    title: string;
    /** As shown, such as "Oct 2026". */
    date: string;
    minutes: number;
    flavour: Flavour;
}
/** The writing, newest first. While it's empty, the home page shows the writing's empty state.
 *  Each post links to /writing/<slug>/, a page the site doesn't build yet: a first post needs the
 *  writing pages too. */
export declare const POSTS: Post[];

// components/Writing
/** From the kitchen: the writing, newest first, or while there's none yet, a notebook page with
 *  the first recipe being written and blank recipe cards waiting on it. */
export declare function Writing(): import("@solidjs/web").JSX.Element;
export interface ListProps {
    posts: Post[];
}
/** The writing as rows: each post's flavour, date, title and reading time. */
export declare function List(props: ListProps): import("@solidjs/web").JSX.Element;
/** The empty notebook: the first recipe being written, and blank recipe cards waiting on it. */
export declare function Notebook(): import("@solidjs/web").JSX.Element;

// data/notes
/** The handwritten notes' words, line by line. The build reads each line's letters from Shantell
 *  Sans (plugins/notes.ts), so a note's words are written here and nowhere else. */
export declare const NOTES: {
    readonly tryOne: readonly ["try one"];
    readonly wasntMe: readonly ["the rest?", "wasn't me"];
    readonly unwrapped: readonly ["the last one, unwrapped"];
    readonly careful: readonly ["hot cocoa, careful"];
};

// bundle
export { h };
export { render };
export { Footer as HotCocoa, type FooterProps as HotCocoaProps, };

