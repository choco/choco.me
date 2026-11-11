// The choco.me components' types, from the site's source (pnpm --dir site bundle).
import type { AnchorHTMLAttributes, CSSProperties, HTMLAttributes, ReactNode, RefObject, SVGProps } from "react";

// components/Box
/** The box of pralines with one left: Nightcap, glowing in its cup and flying its flag, links to
 *  its section; the other cups hold what's left of the rest. The praline, its shadow and its flag
 *  each move in an <svg> of their own, stacked with one viewBox: WebKit moves an <svg> on its
 *  compositor, but an element inside one on its main thread, restyling the whole page with it
 *  every frame. */
export declare function Box(): import("react").JSX.Element;

// components/Button
export type ButtonProps = {
    variant: "primary" | "secondary" | "flavour";
} & AnchorHTMLAttributes<HTMLAnchorElement>;
/** The design system's button, as a link: `primary` in chocolate, `secondary` on the surface with
 *  a strong edge, or `flavour` in the `--flavour` it's set to, lemon by default. */
export declare function Button({ variant, className, children, ...link }: ButtonProps): import("react").JSX.Element;

// lib/flavour
export type Flavour = "strawberry" | "apricot" | "lemon" | "pistachio" | "blueberry" | "lavender";
/** An inline style setting `--flavour` to a flavour's colour. */
export declare const flavour: (name: Flavour) => import("react").CSSProperties;

// components/icons
/** The design system's line doodles, on their 32 grid, drawn in `currentColor`. */
declare const DOODLES: {
    heart: import("react").JSX.Element;
    swirl: import("react").JSX.Element;
    daisy: import("react").JSX.Element;
    squiggle: import("react").JSX.Element;
    pizza: import("react").JSX.Element;
    chocolate: import("react").JSX.Element;
    arrow: import("react").JSX.Element;
};
export type DoodleKind = keyof typeof DOODLES;
export declare function Doodle({ kind, ...props }: {
    kind: DoodleKind;
} & SVGProps<SVGSVGElement>): import("react").JSX.Element;
/** Nightcap's crescent, on a 24 grid. */
export declare const MOON = "M20 14.6A8.6 8.6 0 1 1 9.4 4.1a6.7 6.7 0 0 0 10.6 10.5z";
export declare const MoonIcon: (props: SVGProps<SVGSVGElement>) => import("react").JSX.Element;
export declare const GitHubIcon: (props: SVGProps<SVGSVGElement>) => import("react").JSX.Element;
export declare const BlueskyIcon: (props: SVGProps<SVGSVGElement>) => import("react").JSX.Element;
export declare const MastodonIcon: (props: SVGProps<SVGSVGElement>) => import("react").JSX.Element;
export declare const LinkedInIcon: (props: SVGProps<SVGSVGElement>) => import("react").JSX.Element;
export declare const MailIcon: (props: SVGProps<SVGSVGElement>) => import("react").JSX.Element;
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
/** A layer of things scattered behind a section's content, hidden until the page's clearance
 *  check has run, so none is ever seen on top of text. */
export declare function Scatter({ className, children, }: {
    className?: string;
    children: ReactNode;
}): import("react").JSX.Element;
/** One scattered thing's spot in a `Scatter`. Its `className` sizes it and gives its reach:
 *  `--reach-x`, `--reach-up` and `--reach-down`, how far its motion carries it past the spot, which
 *  the clearance check keeps clear too. */
export declare function Spot({ at, className, children, }: {
    at: Placed;
    className: string;
    children: ReactNode;
}): import("react").JSX.Element;
/** A sprinkle filling its spot, in a flavour and turned, moved by `className`'s animation. */
export declare function Sprinkle({ flavour, turn, className, style, }: {
    flavour: Flavour;
    turn: number;
    className: string;
    style?: CSSProperties;
}): import("react").JSX.Element;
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
export declare function Doodles({ items }: DoodlesProps): import("react").JSX.Element;
/** Hides each scattered thing that would overlap text or a marked drawing (`data-clear`), once
 *  the page is laid out and again when its width changes or the web fonts reflow its text; then
 *  shows the layers. */
export declare function useClearance(root: RefObject<HTMLElement | null>): void;

// components/Footer
export interface FooterProps {
    className?: string;
}
/** The hot cocoa at the bottom of every page: the next praline still cooling, an invitation to
 *  sponsor with marshmallows saving a seat, and the copyright, the appearance switch and the
 *  sign-off. */
export declare function Footer({ className }: FooterProps): import("react").JSX.Element;

// components/Mascot
export interface MascotProps {
    className?: string;
    /** Standing straight instead of leaning to the right, as it does on the box. */
    upright?: boolean;
}
/** The chocolate bar in its salmon wrapper, leaning to its right unless it's upright: it blinks,
 *  waves, and its eyes follow the pointer. The waving arm and the eyes are each an <svg> of their own, over
 *  the bar's and with its viewBox: WebKit moves an <svg> on its compositor, but an element inside
 *  one on its main thread, restyling the whole page with it every frame. */
export declare function Mascot({ className, upright }: MascotProps): import("react").JSX.Element;

// components/Note
export interface NoteProps {
    flavour: "strawberry" | "pistachio" | "lavender";
    /** The arrow's turn, as a CSS transform. */
    arrow: string;
    arrowFirst?: boolean;
    className?: string;
    /** The note's words, from src/data/notes.ts. */
    lines: readonly string[];
}
/** A handwritten aside with the curly arrow, turned to point at its subject from the words. Its
 *  letters take over from the plain line once Shantell Sans has loaded, since their edges fit that
 *  face alone; until then, and in the prerendered page, there's only the line. */
export declare function Note({ flavour, arrow, arrowFirst, className, lines, }: NoteProps): import("react").JSX.Element;

// components/RecipeCard
export interface RecipeCardProps {
    href?: string;
    flavour: Flavour;
    band?: number;
    className?: string;
    style?: CSSProperties;
    children: ReactNode;
    "data-clear"?: boolean;
}
/** A recipe card: white with a lined edge, and a band of scallops in its flavour across its top,
 *  `band` pixels tall a scallop. A link when it has an `href`. Its parent places it, positioned,
 *  and sizes it. */
export declare function RecipeCard({ href, flavour, band, className, style, children, "data-clear": clear, }: RecipeCardProps): import("react").JSX.Element;

// components/Section
export type SectionProps = HTMLAttributes<HTMLElement>;
/** A product's section: a full-bleed band in the product's own ground, edged top and bottom with
 *  paper-cup scallops. Its `className` scopes the product's design system to it. */
export declare function Section({ children, ...section }: SectionProps): import("react").JSX.Element;

// components/Socials
/** Where Enrico is elsewhere: a round link for each, on its own flavour. */
export declare function Socials(): import("react").JSX.Element;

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
export declare function Writing(): import("react").JSX.Element;
export interface ListProps {
    posts: Post[];
}
/** The writing as rows: each post's flavour, date, title and reading time. */
export declare function List({ posts }: ListProps): import("react").JSX.Element;
/** The empty notebook: the first recipe being written, and blank recipe cards waiting on it. */
export declare function Notebook(): import("react").JSX.Element;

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
export { Footer as HotCocoa, type FooterProps as HotCocoaProps, };
export interface ClearedProps {
    className?: string;
    style?: CSSProperties;
    children: ReactNode;
}
/** A box whose scattered things go through the clearance check, as they do on a page, which
 *  keeps them hidden until it has run. */
export declare function Cleared({ className, style, children }: ClearedProps): import("react").JSX.Element;

