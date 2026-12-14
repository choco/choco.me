import type { Plugin } from "vite";
import { designTokens } from "./design.ts";
import { notes } from "./notes.ts";

/** What the components need written before they build, for the site's build and the design
 *  system's bundle alike: the tokens as CSS, and the notes' letters. */
export const plugins = (): Plugin[] => [designTokens(), notes()];
