<script lang="ts">
import { onMount } from "svelte";
import { readEpub, renderReadingPage } from "./read-epub";

const palettes = {
	paper: { label: "淺紙", background: "#faf9f5", ink: "#243138" },
	sepia: { label: "舊紙", background: "#eee1c7", ink: "#34291c" },
	dark: { label: "夜讀", background: "#192733", ink: "#e3edf1" },
};
const sample = `黃昏的窗

風從窗沿走過，把城市翻到下一頁。窗對面亮著一盞燈，像有人在一行字的末尾停了一會兒。

空白並不是缺少文字。它只是替將要來的那一句，留出一點地方。`;

let book: Awaited<ReturnType<typeof readEpub>> | null = null;
let chapter = 0;
let palette: keyof typeof palettes = "paper";
let font = 19;
let spacing = 1.75;
let width = 36;
let text = sample;
let pending = false;
let error = "";
let request = 0;
let picker: HTMLInputElement;

function safeText(value: string) {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function sampleMarkup(value: string) {
	return value.trim().split(/\n\s*\n/).filter(Boolean).map((paragraph, i) => {
		const escaped = safeText(paragraph).replaceAll("\n", "<br>");
		return i === 0 ? `<h1>${escaped}</h1>` : `<p>${escaped}</p>`;
	}).join("");
}


$: markup = book ? book.chapters[chapter]?.html || "" : sampleMarkup(text);
$: frame = renderReadingPage(markup, palettes[palette], font, spacing, width);

async function chooseBook(event: Event) {
	const input = event.currentTarget as HTMLInputElement;
	const file = input.files?.[0];
	if (!file) return;
	const id = ++request;
	error = "";
	pending = true;
	try {
		const loaded = await readEpub(file);
		if (id !== request) return;
		book = loaded;
		chapter = 0;
	} catch (cause) {
		if (id !== request) return;
		error = cause instanceof Error ? cause.message : "無法開啟這本 EPUB。";
	} finally {
		if (id === request) {
			pending = false;
			input.value = "";
		}
	}
}

function resetBook() {
	request++;
	book = null;
	chapter = 0;
	error = "";
	pending = false;
}

let ready = false;
onMount(() => { ready = true; });
</script>

<fieldset class="lab-demo" disabled={!ready}>
	<div class="lab-buttons">
		<button type="button" class="ink-button" onclick={() => picker.click()} disabled={pending}>開啟本機 EPUB</button>
		<input type="file" hidden accept=".epub,application/epub+zip" bind:this={picker} onchange={chooseBook} />
		{#if book || pending}<button type="button" class="ink-button" onclick={resetBook}>回到範例</button>{/if}
	</div>
	<p class="ink-muted format-note">檔案留在此裝置。預覽支援文字及常用 XHTML 排版。</p>
	{#if pending}<p class="lab-status" role="status">讀取章節中…</p>{/if}
	{#if error}<p class="lab-status" role="alert">{error}</p>{/if}

	<div class="reader">
		<div class="reader-options">
			{#if book}
				<strong>{book.title}</strong>
				<label>章節<select class="ink-input" bind:value={chapter}>
					{#each book.chapters as item, i}<option value={i}>{item.title}</option>{/each}
				</select></label>
			{:else}
				<label>試排文字<textarea class="ink-input" bind:value={text} rows="5" maxlength="6000"></textarea></label>
			{/if}
			<label>紙面<select class="ink-input" bind:value={palette}>
				{#each Object.entries(palettes) as [key, value]}<option value={key}>{value.label}</option>{/each}
			</select></label>
			<label>字級 <output>{font} px</output><input type="range" min="14" max="28" bind:value={font} /></label>
			<label>行距 <output>{spacing.toFixed(2)}</output><input type="range" min="1.25" max="2.25" step="0.05" bind:value={spacing} /></label>
			<label>欄寬 <output>{width} ch</output><input type="range" min="18" max="54" bind:value={width} /></label>
		</div>
		<iframe title="EPUB 排版預覽" sandbox="" srcdoc={frame}></iframe>
	</div>
</fieldset>

<style>
	.format-note { margin-block: .5rem; font-size: .8rem; }
	.reader { display: grid; gap: .65rem; grid-template-columns: minmax(8rem, 1fr) minmax(0, 1.85fr); }
	.reader-options { display: grid; gap: .45rem; align-content: start; }
	.reader-options label { display: block; color: var(--ink-muted); font-size: .82rem; }
	.reader-options :is(input,select,textarea) { display: block; width: 100%; }
	.reader-options output { color: var(--ink-accent); }
	iframe { width: 100%; min-height: 23rem; border: 1px solid var(--ink-line); border-radius: .35rem; }
	@media (max-width: 37rem) { .reader { grid-template-columns: minmax(0,1fr); } }
</style>
