import type { APIRoute } from "astro";

// Static assets (CSS, JS, fonts, optimized post images) all live under /_astro/.
// Crawlers must be able to fetch them to render the page and index images, so this
// file deliberately disallows nothing.
const robotsTxt = `
User-agent: *

Sitemap: ${new URL("sitemap-index.xml", import.meta.env.SITE).href}
`.trim();

export const GET: APIRoute = () => {
	return new Response(robotsTxt, {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
		},
	});
};
