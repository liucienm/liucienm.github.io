import { siteConfig } from "../config";
import type I18nKey from "./i18nKey";
import { en } from "./languages/en";
import { es } from "./languages/es";
import { id } from "./languages/id";
import { ja } from "./languages/ja";
import { ko } from "./languages/ko";
import { th } from "./languages/th";
import { tr } from "./languages/tr";
import { vi } from "./languages/vi";
import { zh_CN } from "./languages/zh_CN";
import { zh_TW } from "./languages/zh_TW";

/**
 * Keys every language file must provide. Keys added later are optional and fall
 * back to English so older translation files keep type-checking.
 */
type RequiredKey =
	| "home" | "about" | "archive" | "search"
	| "tags" | "categories" | "recentPosts" | "comments"
	| "untitled" | "uncategorized" | "noTags"
	| "wordCount" | "wordsCount" | "minuteCount" | "minutesCount" | "postCount" | "postsCount"
	| "themeColor" | "lightMode" | "darkMode" | "systemMode"
	| "more" | "author" | "publishedAt" | "license";

export type Translation = { [K in RequiredKey]: string } &
	Partial<Record<Exclude<I18nKey, RequiredKey>, string>>;

const defaultTranslation = en;

/** UI languages the language switch can pick. Content (posts, projects) is never translated. */
export const UI_LANGUAGES = ["zh_CN", "en"] as const;
export type UILanguage = (typeof UI_LANGUAGES)[number];
/** Language used when a first-time visitor has not picked one: English. */
export const DEFAULT_UI_LANGUAGE: UILanguage = "en";
export const LANGUAGE_STORAGE_KEY = "language";
/** Dispatched on `document` after the UI language changed. */
export const LANGUAGE_CHANGE_EVENT = "languagechange";

const map: { [key: string]: Translation } = {
	es: es,
	en: en,
	en_us: en,
	en_gb: en,
	en_au: en,
	zh_cn: zh_CN,
	zh_tw: zh_TW,
	ja: ja,
	ja_jp: ja,
	ko: ko,
	ko_kr: ko,
	th: th,
	th_th: th,
	vi: vi,
	vi_vn: vi,
	id: id,
	tr: tr,
	tr_tr: tr,
};

export function getTranslation(lang: string): Translation {
	return map[lang.toLowerCase()] || defaultTranslation;
}

export function normalizeLanguage(lang: string | null | undefined): string {
	return (lang || siteConfig.lang || "en").replace("-", "_").toLowerCase();
}

/** True when the UI language switch can select this language. */
export function isUILanguage(lang: string): lang is UILanguage {
	return (UI_LANGUAGES as readonly string[]).includes(lang);
}

/**
 * Translate a UI key. On the server this uses the site default; in the browser
 * it prefers the language the visitor picked (persisted in localStorage).
 * Post titles, bodies, tags and project descriptions never go through here.
 */
export function i18n(key: I18nKey, lang?: string): string {
	const current =
		lang ??
		(typeof document !== "undefined" ? getStoredLanguage() : DEFAULT_UI_LANGUAGE);
	return getTranslation(current)[key] ?? getTranslation("en")[key] ?? key;
}

export function getStoredLanguage(): string {
	if (typeof document === "undefined") return DEFAULT_UI_LANGUAGE;
	try {
		const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
		return stored && isUILanguage(stored) ? stored : DEFAULT_UI_LANGUAGE;
	} catch {
		return DEFAULT_UI_LANGUAGE;
	}
}

/** Persist the UI language and notify listeners. */
export function setLanguage(lang: UILanguage): void {
	try {
		localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
	} catch {
		/* storage unavailable: still apply for this page view */
	}
	// `<html lang>` intentionally stays on the *content* language (siteConfig.lang):
	// the articles are Chinese even when the visitor prefers an English UI.
	// Static Astro markup carries data-i18n markers; refresh it right away so the
	// toggle takes effect without waiting for the next page visit.
	applyTranslations(document);
	document.dispatchEvent(new CustomEvent(LANGUAGE_CHANGE_EVENT, { detail: { language: lang } }));
	// <title>/<meta> are page-level; let Layout re-render them for the new language.
	document.dispatchEvent(new CustomEvent("page-meta-translate"));
}

/**
 * Translate elements marked `data-i18n="key"` (textContent),
 * `data-i18n-aria="key"` (aria-label) and `data-i18n-tooltip="key"` (title).
 * Used on first load and after Swup swaps the page, so static Astro markup
 * follows the visitor's language too.
 */
export function applyTranslations(root: ParentNode = document): void {
	root.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
		const key = el.dataset.i18n as I18nKey | undefined;
		if (key) el.textContent = i18n(key);
	});
	root.querySelectorAll<HTMLElement>("[data-i18n-aria]").forEach((el) => {
		const key = el.dataset.i18nAria as I18nKey | undefined;
		if (key) el.setAttribute("aria-label", i18n(key));
	});
	// Hover tooltips (`title` attribute), e.g. the icon-only home link.
	root.querySelectorAll<HTMLElement>("[data-i18n-tooltip]").forEach((el) => {
		const key = el.dataset.i18nTooltip as I18nKey | undefined;
		if (key) el.setAttribute("title", i18n(key));
	});
	// <title>/<meta description> are handled by Layout.applyPageMeta, because Swup
	// replaces only their text (not their data attributes) when swapping pages.
}
