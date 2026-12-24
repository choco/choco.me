/** Where the footer's appearance switch keeps a light or dark choice, which each page applies
 *  before its first paint (src/layouts/Base.astro). */
export const THEME_KEY = "choco-theme";

/** The page's appearance: the system's, or kept light or dark. */
export type Choice = "system" | "light" | "dark";
