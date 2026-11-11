The scatter of doodles and sprinkles behind a section: line doodles from the `Doodles` set swaying slowly, and sprinkles turning as they drift.

Put `Doodles` as the first child of a positioned section and give it its `items`: each a doodle's `kind` or a sprinkle with its `turn`, a `flavour`, and a place, `x` in percent and `y` in any length, with a `phone` place to keep it on phones (without one it hides there). A doodle is drawn in its flavour's `-text` token at 50% opacity, a sprinkle in the flavour itself.

Scatter them densest around the hello, sparse through the middle: about twenty around a hero on a wide screen, one in three of them on phones, and a handful around a quieter section (the writing has a swirl, the chocolate bar and three sprinkles; two on phones). Mix four or more flavours, never two of the same next to each other.

A doodle never touches text or a drawing (a praline, the mascot, a card, a button), at any width. Percent positions drift as the layout narrows, so check every width from phone to wide screen and hide a doodle at the widths where it would collide rather than let it overlap. The layer stays hidden until the page's clearance check has run, which hides each piece that would touch text or an element marked `data-clear` (`Cleared` runs it for a preview).

The consumer provides the section and the items; `Doodle` draws each doodle in `currentColor` (the SVG files are the same drawings, in `cocoa`).
