# choco.me

Enrico Ghirardi's personal site: a design system (`design/`) and the static site built from it (`site/`). This repository is the source of truth for both.

## Development

Work inside `nix develop`, which provides the toolchain; the site's scripts are in `site/package.json`. `pnpm --dir site dev` serves the site rendered the same way the build does, and reloads the page on an edit.

Check layout changes in WebKit at phone width (375px) as well as on desktop, in light and dark: the site is reviewed in Safari, and WebKit-only layout bugs don't show in Chrome.

Dependencies are pinned to exact versions at least two weeks old; `site/pnpm-workspace.yaml` enforces the age for transitive ones too. A bug in a dependency is fixed where it lives, as a pnpm patch in `site/patches/` (`pnpm patch`), with a note in `pnpm-workspace.yaml` on what it fixes, rather than worked around in the site's code.

Biome lints and formats the site with its recommended defaults (`pnpm check`, and `pnpm format` to apply fixes); CI runs `biome ci`. It stands in for ESLint because typescript-eslint doesn't support TypeScript 7 yet.

## Site

The site is Astro pages of Solid components in TypeScript, built with pnpm. Astro renders each page to static HTML at build time, and nothing hydrates: a component runs once, when the page is built, and the page ships no framework. Behaviour in the browser (the saved appearance, the pointer, the clearance check) is a custom element's, defined in `<Component>.element.ts` beside the component that renders it and imported by `src/elements.ts`. A page in `src/pages/` is a thin `.astro` file around one Solid component: `tsc` skips `.astro` files, so anything written in one goes unchecked. Each built page carries a strict Content Security Policy (`security.csp` in `astro.config.ts`), which Astro leaves out in dev: a page loads only its own files, sets styles only from its stylesheets and `style` attributes, and no script writes HTML (Trusted Types). Check a change that loads something new or sets HTML from a script in a built page (`pnpm build`, then `astro preview`). Each component keeps its measures and colours in a CSS module beside it, over the reset in `src/styles/main.css`: modern-normalize, then no default spacing, borders that need only a width, and headings, links and buttons that inherit their type.

- `site/plugins/design.ts` writes `src/styles/tokens.css` from `design/tokens.json`, setting the faces in `design/fonts/`, and `src/styles/<product>.css` from each `site/vendor/<product>/`, scoped to the section's `<product>-scope` class and setting the faces vendored there. Both are build outputs: change the tokens, never the output. Each face also gets stand-ins, local fonts sized to its metrics at the weight `MATCHED_AT` names, so the page doesn't move when the face arrives. A family's axis values beyond its weight (the tokens' `type.variations`, such as the notes' informality) are `--variations-<family>`, and the `font` shorthand resets them: a rule that sets a family with `font` sets `font-variation-settings: var(--variations-<family>)` after it. Set a measure in `em`, never `ch`: a `ch` is the width of whatever face is drawing, the stand-in's until the face loads.
- A handwritten note's words go in `src/data/notes.ts`. `site/plugins/notes.ts` reads each line's letters from Shantell Sans into `src/data/note-letters.json`, a build output like the stylesheets, and the `Note` bounces them one by one with CSS transforms, which run off the main thread; animating a font's axes would re-lay-out the text every frame.
- Motion is nearly free in Safari only while WebKit's compositor runs all of it: transform and opacity keyframes on HTML elements and `<svg>` roots. WebKit runs an animation of an element inside an `<svg>` on its main thread, and then restyles every animated element on the page every frame, so a drawing's moving part is an `<svg>` of its own, stacked over the rest with the same viewBox (see `Mascot`). A listener for animation events does the same. Check a change's idle CPU in Safari.
- A colour that differs by theme is a variable set once, as `light-dark()` of its two values, which follows the page's `color-scheme`: the system's, or the visitor's choice through `data-theme` on `:root`. A value that isn't a colour, such as a shadow, can't use `light-dark()`, so it is set three times: light, dark under `@media (prefers-color-scheme: dark)` for `:root:not([data-theme="light"])`, and dark under `:root[data-theme="dark"]` (see the shadows in `src/styles/tokens.css`).
- Doodles and sprinkles sit in a `Scatter` layer, each at a `Spot`. At every width, the page's clearance check hides any that would touch text or an element marked `data-clear`: mark every drawing, button and card you add with `data-clear`.
- The design system's previews render the components in the browser instead, where a JSX element is a DOM node and placing it a second time moves it: a drawing shared between places is a function returning JSX (see `DOODLES`).
- `site/public/og.png`, the social card, is a 1200 × 630 render of the top of the home page in light mode; render it again when the hello changes.

## Design

Design work starts from `design/README.md`, the design system's brand book, with its tokens, fonts, licences and component previews beside it. A change to the brand book or the tokens lands there first, then in the site. The components are the site's: `pnpm --dir site bundle` builds them, with the site's stylesheet, its custom elements and Solid, into `design/components/` for the design system's previews to mount, so run it after changing a component the design system shows, and commit what it writes. A component the design system shows leaves its placement to its parent, which passes a `class`, so a preview can place it too. A product's section uses that product's own design system, vendored under `site/vendor/<product>/`.

Write the repository's docs to stay true: what something is, where it lives, how to work on it. Leave out what changes with the page's content, such as the products featured right now or tool versions the config already states.
