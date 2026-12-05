import path from "node:path";
import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";

const localImages = import.meta.glob<ImageMetadata>("../**", {
	import: "default",
});

export interface ResolvedImage {
	/** 可直接放进 <meta> 的地址：站内相对路径，或原样的外链。 */
	src: string;
	width?: number;
	height?: number;
	/** 输出产物的 MIME，用于 og:image:type。 */
	format?: string;
}

/**
 * 把 frontmatter 里的图片字段解析成可用于分享卡（og:image）的地址。
 *
 * - `http(s)://` 外链、`data:`、以 `/` 开头的 public 路径：原样返回；
 * - 相对路径（如 `./cover.png`）：按 `basePath` 在 src 下查找，交给 Astro 优化后返回产物地址。
 *
 * 解析规则与 components/misc/ImageWrapper.astro 保持一致，只是这里返回字符串而不是渲染 <img>。
 */
export async function resolveImage(
	image: string | undefined,
	basePath = "",
): Promise<ResolvedImage | undefined> {
	if (!image) {
		return undefined;
	}

	const isLocal = !(
		image.startsWith("/") ||
		image.startsWith("http") ||
		image.startsWith("data:")
	);
	if (!isLocal) {
		return { src: image };
	}

	const key = path
		.normalize(path.join("../", basePath, image))
		.replace(/\\/g, "/");
	const loader = localImages[key];
	if (!loader) {
		console.warn(`[image-utils] 找不到图片：${key}`);
		return undefined;
	}

	const meta = await loader();
	const width = Math.min(meta.width, 1200);
	const height = Math.round((width / meta.width) * meta.height);
	const optimized = await getImage({
		src: meta,
		format: "webp",
		width,
		height,
	});

	return {
		src: optimized.src,
		width,
		height,
		format: "image/webp",
	};
}