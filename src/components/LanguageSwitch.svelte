<script lang="ts">
	import { onMount } from "svelte";
	import {
		DEFAULT_UI_LANGUAGE,
		LANGUAGE_STORAGE_KEY,
		isUILanguage,
		setLanguage,
		type UILanguage,
	} from "@i18n/translation";

	// Explicit (empty) props so Astro's `client:*` typing resolves correctly.
	interface Props {}
	let {}: Props = $props();

	const options: { value: UILanguage; label: string }[] = [
		{ value: "zh_CN", label: "中" },
		{ value: "en", label: "EN" },
	];

	let current: UILanguage = $state(DEFAULT_UI_LANGUAGE);

	function readStored(): UILanguage {
		try {
			const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
			if (isUILanguage(stored)) return stored;
		} catch {
			/* storage unavailable */
		}
		return DEFAULT_UI_LANGUAGE;
	}

	onMount(() => {
		current = readStored();
	});

	// Show the language you would switch TO, so the button is an action, not a status.
	const next = $derived(options.find((o) => o.value !== current) ?? options[0]);

	function toggle() {
		current = next.value;
		setLanguage(current);
	}
</script>

<button
	id="language-switch"
	type="button"
	onclick={toggle}
	aria-label="切换界面语言 / Switch interface language"
	title="切换界面语言 / Switch interface language"
	class="btn-plain scale-animation rounded-lg h-11 min-w-[3.25rem] px-2 active:scale-90 font-bold text-[0.9rem]"
>
	{next.label}
</button>
