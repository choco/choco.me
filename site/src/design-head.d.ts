declare module "virtual:design-head" {
	/** Applies the saved appearance; inline at the top of the head, ahead of the stylesheets. */
	export const themeScript: string;
	/** The ground's colour in each theme, for the browser's chrome. */
	export const grounds: { theme: "light" | "dark"; color: string }[];
	/** The first screen's faces, for the page to preload. */
	export const firstFaces: string[];
}
