import { type ReactNode, useRef } from "react";
import { useClearance } from "./Doodles";
import { Footer } from "./Footer";

/** A page of the site: its content, the hot cocoa under it, and the clearance check over both. */
export function Page({
	className,
	children,
}: {
	className?: string;
	children: ReactNode;
}) {
	const page = useRef<HTMLDivElement>(null);
	useClearance(page);
	return (
		<div ref={page} className="relative min-h-screen overflow-x-clip">
			<main className={className}>{children}</main>
			<Footer />
		</div>
	);
}
