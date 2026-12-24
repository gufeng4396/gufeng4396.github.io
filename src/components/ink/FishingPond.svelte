<script lang="ts">
import { onMount } from "svelte";
import FishSprite from "./FishSprite.svelte";
import { readInkSetting, saveInkSetting } from "@utils/ink-settings";

export let posts: { title: string; url: string }[] = [];
export let secretUrl: string;

const treasures = [
	{ id: "rain", title: "薄雨", text: "天把最后一滴雨／借给还没干的那一页。" },
	{ id: "tide", title: "潮汐", text: "池底没有月亮，只有一枚／被水磨亮的逗号。" },
	{ id: "midnight", title: "夜半来信", text: "墨水瓶里住著一扇窗。", url: secretUrl },
];

let open = true;
let effects = true;
let fishing = false;
let timer: number | undefined;
let collected: string[] = [];
let result: { title: string; text?: string; url?: string } | null = null;

function cancel() {
	window.clearTimeout(timer);
	fishing = false;
}

function cast() {
	if (fishing) {
		cancel();
		return;
	}
	result = null;
	fishing = true;
	timer = window.setTimeout(() => {
		const choices = [...posts.map((post) => ({ ...post, text: "从旧日记里浮起的一页。", id: null })), ...treasures];
		const caught = choices[Math.floor(Math.random() * choices.length)];
		result = caught;
		if (caught.id && !collected.includes(caught.id)) {
			collected = [...collected, caught.id];
			saveInkSetting("pond-collection", JSON.stringify(collected));
		}
		fishing = false;
	}, 850);
}

onMount(() => {
	open = readInkSetting("pond-open") !== "off";
	effects = readInkSetting("pond-effects") !== "off";
	try {
		const stored: unknown = JSON.parse(readInkSetting("pond-collection") ?? "[]");
		if (Array.isArray(stored)) collected = treasures.filter((item) => stored.includes(item.id)).map((item) => item.id);
	} catch {
		collected = [];
	}
	return cancel;
});
</script>

<details class="pond ink-card" {open}>
	<summary onclick={(event) => {
		event.preventDefault();
		open = !open;
		saveInkSetting("pond-open", open ? "on" : "off");
		if (!open) cancel();
	}}>咸鱼池塘 <span aria-hidden="true">⌄</span></summary>
	<div class="water" class:fishing class:effects>
		<div class="reeds" aria-hidden="true"></div>
		<div class="ring" aria-hidden="true"></div>
		<div class="hook" aria-hidden="true"></div>
		<div class="bubbles" aria-hidden="true"><i></i><i></i><i></i></div>
		<button class="fish" type="button" aria-label={fishing ? "收起鱼钩" : "点咸鱼开始垂钓"} onclick={cast}>
			<FishSprite />
		</button>
	</div>
	<div class="pond-controls">
		<button type="button" class="ink-button" onclick={cast}>{fishing ? "收起鱼钩" : "垂钓"}</button>
		<label><input type="checkbox" bind:checked={effects} onchange={() => saveInkSetting("pond-effects", effects ? "on" : "off")} /> 水波动画</label>
	</div>
	<div class="catch" aria-live="polite">
		{#if fishing}
			<p>等一等，水面动了。</p>
		{:else if result}
			{#if result.url}<a class="ink-link" href={result.url}>{result.title} ↗</a>{:else}<strong>{result.title}</strong>{/if}
			{#if result.text}<p>{result.text}</p>{/if}
		{/if}
	</div>
	<details class="collection">
		<summary>收藏 <span>{collected.length}</span></summary>
		{#if collected.length}
			<ul>
				{#each treasures.filter((treasure) => collected.includes(treasure.id)) as treasure (treasure.id)}
					<li>
						{#if treasure.url}<a class="ink-link" href={treasure.url}>{treasure.title}</a>{:else}<strong>{treasure.title}</strong>{/if}
						<p>{treasure.text}</p>
					</li>
				{/each}
			</ul>
		{:else}
			<p>钓到的诗句和彩蛋会留在这里。</p>
		{/if}
	</details>
</details>

<style>
	.pond { padding: .75rem; overflow: hidden; }
	summary { cursor: pointer; font-size: .85rem; font-weight: 600; display: flex; align-items: center; justify-content: space-between; min-height: 1.8rem; }
	summary::-webkit-details-marker { display: none; }
	summary span { color: var(--ink-muted); }
	.water { margin: .45rem 0 .55rem; position: relative; isolation: isolate; overflow: hidden; border: 1px solid #50777a; border-radius: .3rem; aspect-ratio: 2.2; background: repeating-linear-gradient(0deg, #48868725 0 2px, transparent 2px 8px), linear-gradient(#153c47,#28636e 66%,#15424e); }
	.reeds { position: absolute; bottom: 0; left: 0; width: 100%; height: 42%; background: #163944; clip-path: polygon(0 0,7% 0,7% 35%,11% 35%,11% 60%,17% 60%,17% 25%,21% 25%,21% 80%,70% 80%,70% 64%,76% 64%,76% 28%,80% 28%,80% 58%,84% 58%,84% 0,90% 0,90% 20%,96% 20%,96% 48%,100% 48%,100% 100%,0 100%); }
	.fish { position: absolute; z-index: 2; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 3.4rem; padding: .4rem; border-radius: .3rem; touch-action: manipulation; }
	.fish:focus-visible { outline: 2px solid #f0d9ae; }
	.hook { display: none; position: absolute; width: 12%; height: 44%; border-right: 1px solid #eac99e; border-bottom: 2px solid #eac99e; border-radius: 0 0 50% 0; top: 0; left: 50%; transform: translateX(-90%); }
	.fishing .hook { display: block; }
	.ring { position: absolute; inset: 32% 30% 22%; border: 1px solid #a5e8d9b0; border-radius: 50%; opacity: 0; }
	.effects.fishing .ring { animation: pond-wave .85s ease-out; }
	.bubbles i { position: absolute; width: 5px; height: 5px; border: 1px solid #bfdfd9a0; right: 18%; top: 36%; }
	.bubbles i:nth-child(2) { right: 22%; top: 53%; width: 3px; height: 3px; }
	.bubbles i:nth-child(3) { right: 15%; top: 63%; width: 4px; height: 4px; }
	.effects.fishing .bubbles { animation: bubbles .85s both; }
	.pond-controls { display: flex; justify-content: space-between; gap: .25rem; align-items: center; flex-wrap: wrap; }
	.pond-controls label { font-size: .73rem; color: var(--ink-muted); }
	.pond-controls .ink-button { min-height: 1.9rem; font-size: .75rem; padding: .2rem .5rem; }
	.catch:not(:empty), .collection { border-top: 1px solid var(--ink-line); margin-top: .55rem; padding-top: .45rem; }
	.catch, .collection p { color: var(--ink-muted); font-size: .78rem; line-height: 1.45; }
	.collection li + li { margin-top: .45rem; }
	:global(.other-side) .water { filter: grayscale(1); }
	@keyframes pond-wave { from { transform: scale(.15); opacity: 1; } to { transform: scale(1.45); opacity: 0; } }
	@keyframes bubbles { from { opacity: 0; transform: translateY(.8rem); } to { opacity: 1; transform: none; } }
</style>
