A pill button that springs when you reach it: `chocolate` for the one action a view is about, outlined for the rest, and a flavour for something playful.

Use `variant="primary"` once per view, for its main action ("Visit Nightcap"). Everything else is `variant="secondary"`. `variant="flavour"` fills the pill with a flavour: set `--flavour` on it (`style={{ "--flavour": "var(--pistachio)" }}`; `lemon` by default), and use it for light, optional things such as a sign-off or a small extra.

`Button` is a link: the consumer provides its `href` and its label in sentence case. A doodle (`Doodle`) may go before the label; it's drawn at 20px in `currentColor`.

- Do: "Visit Nightcap", "See it on GitHub", "Say hello".
- Don't: "Click here", "Learn more", two primary buttons side by side.
