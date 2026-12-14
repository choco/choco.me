import notes from "../data/note-letters.json";
import { Doodle } from "./icons";
import styles from "./Note.module.css";

/** Each line's letters, in em: each box's edges along the line, and how far it moves at the top of
 *  the bounce (plugins/notes.ts). */
const letters: Partial<
	Record<string, { x0: number; x1: number; dy: number }[]>
> = notes.lines;

/** One line of a note, and over it the same line letter by letter, which bounces once the note is
 *  loaded. Each letter is a box the width of that letter holding a copy of the whole line, drawn by
 *  CSS and offset back into place, so the letter is shaped as it is in the line; the real line
 *  underneath is what's read, selected and found. */
function Line(props: { text: string }) {
	const line = letters[props.text];
	if (!line)
		throw new Error(
			`"${props.text}" isn't in src/data/notes.ts, so the build hasn't read its letters`,
		);
	return (
		<span class={styles.line} style={{ "--text": JSON.stringify(props.text) }}>
			<span class={styles.words}>{props.text}</span>
			<span class={styles.letters} aria-hidden="true">
				{line.map((letter) => (
					<span
						style={{
							"--x0": `${letter.x0}`,
							"--x1": `${letter.x1}`,
							"--dy": `${letter.dy}`,
						}}
					/>
				))}
			</span>
		</span>
	);
}

export interface NoteProps {
	flavour: "strawberry" | "pistachio" | "lavender";
	/** The arrow's turn, as a CSS transform. */
	arrow: string;
	arrowFirst?: boolean;
	class?: string;
	/** The note's words, from src/data/notes.ts. */
	lines: readonly string[];
}

/** A handwritten aside with the curly arrow, turned to point at its subject from the words. Its
 *  letters take over from the plain line once Shantell Sans has loaded (`<choco-note>`), since
 *  their edges fit that face alone. */
export function Note(props: NoteProps) {
	const mark = () => (
		<Doodle
			kind="arrow"
			class={styles.arrow}
			style={{ transform: props.arrow }}
		/>
	);
	return (
		<choco-note
			class={["note", styles.note, props.class]}
			style={{ "--note": `var(--${props.flavour}-text)` }}
			data-font={notes.font}
		>
			{props.arrowFirst && mark()}
			{/* Translated, the real line would no longer match the letters drawn over it. */}
			<span translate="no">
				{props.lines.map((line, i) => (
					<>
						{i > 0 && <br />}
						<Line text={line} />
					</>
				))}
			</span>
			{!props.arrowFirst && mark()}
		</choco-note>
	);
}
