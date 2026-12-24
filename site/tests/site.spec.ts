import { expect, type Page, test } from "@playwright/test";

const PAGES = { home: "/", "404": "/404.html", post: "/writing/everything/" };

// Where the content fills the page's width and the check has the most doodles to hide; on a phone
// or a wide screen nearly all of them are clear by where they're put.
const TABLET = 768;

/** Everything the browser reports going wrong on the page, the policy's refusals included. */
function complaints(page: Page) {
	const all: string[] = [];
	page.on("console", (message) => {
		if (message.type() === "error") all.push(message.text());
	});
	page.on("pageerror", (error) => all.push(error.message));
	page.on("requestfailed", (request) => all.push(`failed: ${request.url()}`));
	page.on("response", (response) => {
		if (response.status() >= 400)
			all.push(`${response.status()}: ${response.url()}`);
	});
	return all;
}

/** What's wrong with where things are: the text, pictures and marked elements the page cuts off at
 *  its sides, and the shown doodles that touch any of them. */
const misplaced = (page: Page) =>
	page.evaluate(() => {
		const things = [
			...document.querySelectorAll("[data-clear], img, input"),
		].map((node): [Node, DOMRect[]] => [node, [node.getBoundingClientRect()]]);
		const range = document.createRange();
		const texts = document.createTreeWalker(
			document.body,
			NodeFilter.SHOW_TEXT,
		);
		for (let node = texts.nextNode(); node; node = texts.nextNode()) {
			if (!node.textContent?.trim()) continue;
			if (node.parentElement?.closest("script, [data-doodles]")) continue;
			range.selectNodeContents(node);
			things.push([node, [...range.getClientRects()]]);
		}
		const drawn = things.flatMap(([node, boxes]) =>
			boxes.filter((box) => box.width > 0).map((box) => ({ node, box })),
		);
		const name = (node: Node) =>
			`${node.nodeName} ${node.textContent?.trim().slice(0, 40)}`;

		const width = document.documentElement.clientWidth;
		const cutOff = drawn.filter(({ node, box }) => {
			// What a box scrolls can be reached, as long as the box itself can.
			let scroller = node.parentElement;
			while (
				scroller &&
				!/auto|scroll/.test(getComputedStyle(scroller).overflowX)
			)
				scroller = scroller.parentElement;
			const { left, right } = scroller?.getBoundingClientRect() ?? box;
			return left < -1 || right > width + 1;
		});
		const spots = [...document.querySelectorAll("[data-spot]")].filter(
			(spot) => getComputedStyle(spot).visibility !== "hidden",
		);
		const touched = drawn.filter(({ node, box }) =>
			spots.some((spot) => {
				const at = spot.getBoundingClientRect();
				return (
					// A drawing's own scatter is part of it.
					!node.contains(spot) &&
					at.width > 0 &&
					at.left < box.right &&
					at.right > box.left &&
					at.top < box.bottom &&
					at.bottom > box.top
				);
			}),
		);
		return {
			cutOff: cutOff.map(({ node }) => name(node)),
			touched: touched.map(({ node }) => name(node)),
		};
	});

async function expectInPlace(page: Page) {
	await expect(page.locator("[data-doodles]")).not.toHaveCount(0);
	await expect(page.locator("[data-doodles]:not([data-ready])")).toHaveCount(0);
	await expect.poll(() => misplaced(page)).toEqual({ cutOff: [], touched: [] });
}

for (const [name, path] of Object.entries(PAGES))
	for (const width of [375, TABLET, 1280])
		for (const colorScheme of ["light", "dark"] as const)
			test.describe(`${name}, ${width}px, ${colorScheme}`, () => {
				test.use({ viewport: { width, height: 800 }, colorScheme });

				test("is whole", async ({ page }) => {
					const errors = complaints(page);
					await page.goto(path);
					await expectInPlace(page);
					await expect(
						page.locator("choco-note:not([data-loaded])"),
					).toHaveCount(0);
					for (const image of await page.locator("img").all()) {
						// A post's pictures load as they come near the screen.
						await image.scrollIntoViewIfNeeded();
						await expect(image).not.toHaveJSProperty("naturalWidth", 0);
					}
					expect(errors).toEqual([]);
				});
			});

test.describe("while the page loads", () => {
	test.use({ viewport: { width: TABLET, height: 800 } });

	test("clears the scatter when the stylesheets come after the script", async ({
		page,
		browserName,
	}) => {
		test.skip(
			browserName === "chromium",
			"Chromium holds a page's scripts for its stylesheets",
		);
		const errors = complaints(page);
		// Safari can draw the page, and so report a size, before its stylesheets are in. Playwright's
		// WebKit never does, so here a size is reported as soon as it's asked for.
		await page.addInitScript(() => {
			window.ResizeObserver = class extends ResizeObserver {
				#report: ResizeObserverCallback;
				constructor(report: ResizeObserverCallback) {
					super(report);
					this.#report = report;
				}
				observe(target: Element, options?: ResizeObserverOptions) {
					super.observe(target, options);
					this.#report([], this);
				}
			};
		});
		const styles = Promise.withResolvers<void>();
		await page.route("**/*.css", async (route) => {
			await styles.promise;
			await route.continue();
		});
		await page.goto("/", { waitUntil: "commit" });
		await expect
			.poll(() => page.evaluate(() => !!customElements.get("choco-clearance")))
			.toBe(true);
		styles.resolve();
		await expectInPlace(page);
		expect(errors).toEqual([]);
	});

	test("shows its words and doodles without the fonts", async ({ page }) => {
		await page.route("**/*.woff2", (route) => route.abort());
		await page.goto("/");
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
		await expectInPlace(page);
	});
});

test.describe("a saved theme", () => {
	test.use({ colorScheme: "light" });

	/** The page is drawn in the theme, and the browser's own bar is given its colour. */
	const expectTheme = (page: Page, theme: string) =>
		expect
			.poll(() =>
				page.evaluate(() => ({
					page: getComputedStyle(document.documentElement).colorScheme,
					bar: [...document.querySelectorAll<HTMLMetaElement>("[data-scheme]")]
						.filter((meta) => matchMedia(meta.media).matches)
						.map((meta) => meta.dataset.scheme),
				})),
			)
			.toEqual({ page: theme, bar: [theme] });

	const choose = (page: Page, name: string) =>
		page.getByRole("button", { name, exact: true }).click();

	test("is there before the page's module runs", async ({ page }) => {
		await page.goto("/");
		await choose(page, "Dark");
		await page.route("**/*.js", (route) => route.abort());
		await page.reload();
		await expectTheme(page, "dark");
	});

	test("follows a change in another tab", async ({ page, context }) => {
		await page.goto("/");
		const other = await context.newPage();
		await other.goto("/");
		await choose(other, "Dark");
		await expectTheme(page, "dark");
		await expect(
			page.getByRole("button", { name: "Dark", exact: true }),
		).toHaveAttribute("aria-pressed", "true");
	});

	test("follows a change made on the page gone back from", async ({
		page,
		browserName,
	}) => {
		test.skip(
			browserName === "webkit",
			"Playwright's WebKit doesn't keep a page to go back to",
		);
		await page.addInitScript(() => {
			addEventListener("pageshow", (event) => {
				document.documentElement.dataset.restored = String(event.persisted);
			});
			// Chromium also tells the restored page of the change as it would another tab. Without
			// that, the page has only its return to go by.
			addEventListener("storage", (event) => event.stopImmediatePropagation());
		});
		await page.goto(PAGES.post);
		await page.goto("/");
		await choose(page, "Dark");
		await page.goBack({ waitUntil: "commit" });
		await expect(page.locator("html")).toHaveAttribute("data-restored", "true");
		await expectTheme(page, "dark");
	});
});

test("shows the visitor's year", async ({ page }) => {
	await page.clock.setFixedTime(new Date(2040, 5, 1));
	await page.goto("/");
	await expect(page.getByText("© 2040 Enrico Ghirardi")).toHaveCount(1);
});
