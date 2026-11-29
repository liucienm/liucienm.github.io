import rss from "@astrojs/rss";
import { getSortedPosts } from "@utils/content-utils";
import { url } from "@utils/url-utils";
import type { APIContext } from "astro";
import { getImage } from "astro:assets";
import MarkdownIt from "markdown-it";
import path from "node:path";
import sanitizeHtml from "sanitize-html";
import { siteConfig } from "@/config";

const parser = new MarkdownIt();

/** Images that live next to a post, used to resolve `./image.jpg` references. */
const postImages = import.meta.glob<ImageMetadata>(
	"../content/posts/**/*.{jpg,jpeg,png,webp,avif}",
	{ import: "default", eager: true },
);

function stripInvalidXmlChars(str: string): string {
	return str.replace(
		// biome-ignore lint/suspicious/noControlCharactersInRegex: https://www.w3.org/TR/xml/#charsets
		/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F\uFDD0-\uFDEF\uFFFE\uFFFF]/g,
		"",
	);
}

/**
 * Markdown images in a post are relative (`./cover.jpg`) and, in the built site,
 * they are served from the optimized `_astro/` output. Resolve them to the same
 * absolute URLs the page uses, otherwise feed readers request a 404.
 */
async function resolvePostImages(
	markdown: string,
	postId: string,
	site: URL,
): Promise<string> {
	// `postId` is the entry id, e.g. "welcome/index.md" or "welcome"; images sit next
	// to the entry file, so map it to the containing directory.
	const postDir = path.posix.dirname(postId);
	const reference = /!\[[^\]]*\]\(\.\/([^)\s]+)\)/g;
	let result = markdown;
	for (const match of markdown.matchAll(reference)) {
		const [fullMatch, relativePath] = match;
		const key = path.posix.normalize(`../content/posts/${postDir}/${relativePath}`);
		const image = postImages[key];
		if (!image) {
			console.warn(`[rss] image not found for post "${postId}": ${relativePath}`);
			continue;
		}
		const optimized = await getImage({ src: image, width: 1200 });
		result = result.replace(fullMatch, fullMatch.replace(`./${relativePath}`, new URL(optimized.src, site).href));
	}
	return result;
}

/** Make every relative src/href absolute so feed readers can follow them. */
function absolutize(html: string, pageUrl: URL): string {
	return html.replace(/(src|href)="([^"]+)"/g, (attribute, name: string, value: string) => {
		if (/^(https?:|mailto:|data:|#)/i.test(value)) return attribute;
		try {
			return `${name}="${new URL(value, pageUrl).href}"`;
		} catch {
			return attribute;
		}
	});
}

export async function GET(context: APIContext) {
	const blog = await getSortedPosts();
	const site = context.site ?? new URL("https://fuwari.vercel.app");

	const items = await Promise.all(
		blog.map(async (post) => {
			const content =
				typeof post.body === "string" ? post.body : String(post.body || "");
			const cleanedContent = stripInvalidXmlChars(content);
			const postUrl = new URL(url(`/posts/${post.slug}/`), site);
			const withImages = await resolvePostImages(
				cleanedContent,
				post.id,
				site,
			);
			const html = sanitizeHtml(parser.render(withImages), {
				allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img"]),
				allowedAttributes: {
					...sanitizeHtml.defaults.allowedAttributes,
					img: ["src", "alt", "title", "width", "height"],
				},
			});

			return {
				title: post.data.title,
				pubDate: post.data.published,
				description: post.data.description || "",
				link: postUrl.href,
				content: absolutize(html, postUrl),
			};
		}),
	);

	return rss({
		title: siteConfig.title,
		description: siteConfig.subtitle || "No description",
		site,
		items,
		customData: `<language>${siteConfig.lang}</language>`,
	});
}
