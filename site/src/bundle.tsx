import "./styles/main.css";
import { type CSSProperties, type ReactNode, useRef } from "react";
import { useClearance } from "./components/Doodles";

export { Box } from "./components/Box";
export { Button } from "./components/Button";
export { Doodles } from "./components/Doodles";
export {
	Footer as HotCocoa,
	type FooterProps as HotCocoaProps,
} from "./components/Footer";
export { Doodle } from "./components/icons";
export { Mascot } from "./components/Mascot";
export { Note } from "./components/Note";
export { RecipeCard } from "./components/RecipeCard";
export { Section } from "./components/Section";
export { Socials } from "./components/Socials";
export { List, Notebook } from "./components/Writing";
export { NOTES } from "./data/notes";

export interface ClearedProps {
	className?: string;
	style?: CSSProperties;
	children: ReactNode;
}

/** A box whose scattered things go through the clearance check, as they do on a page, which
 *  keeps them hidden until it has run. */
export function Cleared({ className, style, children }: ClearedProps) {
	const box = useRef<HTMLDivElement>(null);
	useClearance(box);
	return (
		<div ref={box} className={className} style={style}>
			{children}
		</div>
	);
}
