import { defineConfig } from "@playwright/test";

const PORT = 4840;

export default defineConfig({
	testDir: "tests",
	outputDir: "../build/test-results",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	use: { baseURL: `http://localhost:${PORT}` },
	projects: [
		{
			name: "chromium",
			use: {
				// The whole browser, with the cache Playwright turns off: going back restores a page as it
				// was, which the headless shell never does.
				channel: "chromium",
				launchOptions: {
					ignoreDefaultArgs: ["--disable-back-forward-cache"],
				},
			},
		},
		{ name: "webkit", use: { browserName: "webkit" } },
	],
	// A built site, since Astro leaves the security policy out in dev. --ignore-lock keeps the server
	// in the foreground, where Playwright can stop it: Astro puts a coding agent's in the background.
	webServer: {
		command: `astro build --outDir ../build/test && astro preview --outDir ../build/test --port ${PORT} --ignore-lock`,
		env: { CHOCO_POSTS: "./tests/posts" },
		url: `http://localhost:${PORT}`,
	},
});
