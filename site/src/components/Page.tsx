import { type ReactNode, type RefObject, useEffect, useRef } from "react";
import { useClearance } from "./Doodles";
import { Footer } from "./Footer";
import styles from "./Page.module.css";

/** Marks the root `data-near-end` while the viewport's middle line is in the page's lower half,
 *  that is while the page is scrolled nearer its end than its top, so scrolling past the end shows
 *  the cocoa (main.css). A page too short to scroll stays unmarked. */
function useNearEnd(lowerHalf: RefObject<HTMLElement | null>) {
	useEffect(() => {
		const half = lowerHalf.current;
		if (!half) throw new Error("the page has no lower half");
		const root = document.documentElement;
		const middle = new IntersectionObserver(
			([entry]) =>
				root.toggleAttribute(
					"data-near-end",
					entry.isIntersecting && root.scrollHeight > root.clientHeight,
				),
			{ rootMargin: "-50% 0px -50% 0px" },
		);
		middle.observe(half);
		return () => middle.disconnect();
	}, [lowerHalf]);
}

/** A page of the site: its content, the hot cocoa under it, and the clearance check over both. */
export function Page({
	className,
	children,
}: {
	className?: string;
	children: ReactNode;
}) {
	const page = useRef<HTMLDivElement>(null);
	const lowerHalf = useRef<HTMLDivElement>(null);
	useClearance(page);
	useNearEnd(lowerHalf);
	return (
		<div ref={page} className="relative min-h-screen overflow-x-clip">
			<main className={className}>{children}</main>
			<Footer className={styles.footer} />
			<div ref={lowerHalf} className={styles.lowerHalf} aria-hidden="true" />
		</div>
	);
}
