import type { JSX } from "@solidjs/web";
import { Clearance } from "./components/Doodles.element";
import { Year } from "./components/Footer.element";
import { Mascot } from "./components/Mascot.element";
import { Note } from "./components/Note.element";
import { NearEnd } from "./components/Page.element";
import { ThemeSwitch } from "./components/ThemeSwitch.element";

function define<Tag extends string>(
	elements: Record<Tag, CustomElementConstructor>,
) {
	for (const tag in elements) customElements.define(tag, elements[tag]);
	return elements;
}

/** The custom elements that give the components their behaviour, by tag: each one's class is
 *  beside the component that renders it. Every page defines them, and so does the design system's
 *  bundle. */
// Defined as this module runs, before anything renders: WebKit never upgrades an element Solid
// imports from a template before the page's registry has been used. The stylesheets can still be
// loading, so an element that reads them waits for the page to load (see Note and Clearance).
const ELEMENTS = define({
	"choco-clearance": Clearance,
	"choco-mascot": Mascot,
	"choco-near-end": NearEnd,
	"choco-note": Note,
	"choco-theme-switch": ThemeSwitch,
	"choco-year": Year,
});

type Tags = Record<keyof typeof ELEMENTS, JSX.HTMLAttributes<HTMLElement>>;

declare module "@solidjs/web" {
	namespace JSX {
		interface IntrinsicElements extends Tags {}
	}
}
