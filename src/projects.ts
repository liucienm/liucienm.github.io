import { profileConfig } from "./config";

/**
 * Projects shown on /projects/.
 *
 * Add a project here and it appears on the page. Nothing is fetched from GitHub,
 * so the list is fully under your control and builds never depend on the API.
 *
 * Example:
 *   {
 *     name: "my-project",
 *     description: "一句话介绍这个项目做什么。",
 *     githubUrl: "https://github.com/liucienm/my-project",
 *     tech: ["TypeScript", "Astro"],
 *   },
 */
export type Project = {
	name: string;
	/** Short description. Shown as-is; the language switch does not translate it. */
	description: string;
	githubUrl: string;
	/** Optional tech / topic tags. */
	tech?: string[];
};

export const projects: Project[] = [];

/** Link used by the empty state and the page header. */
export const projectsGitHubUrl: string =
	profileConfig.links.find((l) => /github\.com/i.test(l.url))?.url ??
	`https://github.com/`;
