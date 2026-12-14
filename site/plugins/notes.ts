import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Blob, Face, Font, Buffer as Run, shape, Variation } from "harfbuzzjs";
import subsetFont from "subset-font";
import type { Plugin } from "vite";
import { NOTES } from "../src/data/notes.ts";
import { styleFace, write } from "./design.ts";

/** One letter of a note's line, in em: its box's edges along the line, halfway to its neighbours'
 *  ink, and how far it moves at the top of the bounce. */
interface Letter {
	x0: number;
	x1: number;
	dy: number;
}

// How far the notes bounce, on Shantell Sans' bounce axis.
const BOUNCE = 70;
// How far the first and last letters' boxes reach past their ink.
const MARGIN = 0.3;
const SOURCE = fileURLToPath(new URL("../src/data/notes.ts", import.meta.url));
const OUTPUT = fileURLToPath(
	new URL("../src/data/note-letters.json", import.meta.url),
);

// A thousandth of an em is under half the tightest gap between two letters' ink.
const em = (units: number, upem: number) =>
	Math.round((units / upem) * 1e3) / 1e3;

function letters(
	font: Font,
	lifted: Font,
	upem: number,
	line: string,
): Letter[] {
	const run = new Run();
	run.addText(line);
	run.guessSegmentProperties();
	shape(font, run);
	const positions = run.getGlyphPositions();
	const inks: { left: number; right: number; lift: number }[] = [];
	let x = 0;
	for (const [i, glyph] of run.getGlyphInfos().entries()) {
		const ink = font.glyphExtents(glyph.codepoint);
		const top = lifted.glyphExtents(glyph.codepoint);
		if (ink && top && ink.width > 0) {
			const left = x + positions[i].xOffset + ink.xBearing;
			inks.push({
				left,
				right: left + ink.width,
				lift: top.yBearing - ink.yBearing,
			});
		}
		x += positions[i].xAdvance;
	}
	for (const [i, ink] of inks.slice(1).entries())
		if (ink.left < inks[i].right)
			throw new Error(
				`"${line}": two letters' ink overlaps, so their boxes can't part them`,
			);
	return inks.map((ink, i) => ({
		x0: em(
			i === 0 ? ink.left - MARGIN * upem : (inks[i - 1].right + ink.left) / 2,
			upem,
		),
		x1: em(
			i === inks.length - 1
				? ink.right + MARGIN * upem
				: (ink.right + inks[i + 1].left) / 2,
			upem,
		),
		dy: em(-ink.lift, upem),
	}));
}

// The letters, and the face they were read from as a CSS font shorthand.
async function read(notes: Record<string, readonly string[]>): Promise<{
	font: string;
	lines: Record<string, Letter[]>;
}> {
	const { family, file, axes } = styleFace("note");
	// The face as a note sets it, but keeping the bounce axis, to read how far each glyph moves.
	const sfnt = await subsetFont(readFileSync(file), null, {
		targetFormat: "sfnt",
		keepAllGlyphs: true,
		variationAxes: { ...axes, BNCE: { min: 0, max: BOUNCE } },
	});
	const shantell = new Face(new Blob(sfnt));
	const font = new Font(shantell);
	const lifted = new Font(shantell);
	lifted.setVariations([new Variation("BNCE", BOUNCE)]);
	const lines = Object.fromEntries(
		Object.values(notes)
			.flat()
			.map((line) => [line, letters(font, lifted, shantell.upem, line)]),
	);
	return { font: `${axes.wght} 1em "${family}"`, lines };
}

/** src/data/note-letters.json: each line of the notes in src/data/notes.ts, as its letters,
 *  shaped by HarfBuzz from Shantell Sans as the browser shapes them, so a note can bounce letter by
 *  letter; and the face they fit, which a note waits for. Written before Vite reads anything, and
 *  again when the notes change while serving. */
export function notes(): Plugin {
	const save = async (notes: Record<string, readonly string[]>) =>
		write(OUTPUT, `${JSON.stringify(await read(notes), null, "\t")}\n`);
	return {
		name: "choco:notes",
		config: () => save(NOTES),
		// Before the page reloads for the change, so it renders with the new lines' letters.
		async handleHotUpdate({ file, server }) {
			if (file !== SOURCE) return;
			try {
				await save((await server.ssrLoadModule(SOURCE)).NOTES);
			} catch (error) {
				server.config.logger.error(`${file}: ${(error as Error).message}`);
			}
		},
	};
}
