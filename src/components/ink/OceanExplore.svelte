<script lang="ts">
import type { ExplorablePost } from "@utils/explorable-posts";
import FishSprite from "./FishSprite.svelte";

export let posts: ExplorablePost[] = [];
export let homeUrl: string;

const positions = [[19, 30], [44, 27], [77, 33], [26, 58], [57, 57], [81, 68]];
const directions: Record<string, [number, number]> = {
	ArrowUp: [0, -1], w: [0, -1],
	ArrowLeft: [-1, 0], a: [-1, 0],
	ArrowDown: [0, 1], s: [0, 1],
	ArrowRight: [1, 0], d: [1, 0],
};

let batch = 0;
let x = 49;
let y = 81;
let flipped = false;
let selected: ExplorablePost | null = null;
let surface: HTMLDivElement;

$: bottles = posts.slice(batch * positions.length, (batch + 1) * positions.length)
	.map((post, index) => ({
		post,
		topic: post.tags.find((tag) => /\D/.test(tag)) || post.category || "札记",
		x: positions[index][0],
		y: positions[index][1],
	}));

function move(dx: number, dy: number) {
	x = Math.min(94, Math.max(6, x + dx * 4));
	y = Math.min(90, Math.max(10, y + dy * 5));
	if (dx) flipped = dx < 0;
	const hit = bottles.find((bottle) => Math.abs(bottle.x - x) < 7 && Math.abs(bottle.y - y) < 8);
	if (hit) selected = hit.post;
}

function keys(event: KeyboardEvent) {
	if (event.altKey || event.metaKey || event.ctrlKey) return;
	const direction = directions[event.key] || directions[event.key.toLowerCase()];
	if (direction) {
		event.preventDefault();
		move(...direction);
	} else if (event.key === "Escape") {
		event.preventDefault();
		selected = null;
	}
}

function changeBatch() {
	batch = (batch + 1) % Math.ceil(posts.length / positions.length);
	selected = null;
	x = 49;
	y = 81;
}
</script>

<section class="ocean ink-card" aria-labelledby="ocean-title">
	<header>
		<div>
			<p class="ocean-kicker">404 <span>·</span> LOST IN THE OCEAN</p>
			<h1 id="ocean-title">海底迷航</h1>
			<p>这页沉进了海里。浮起来的墨水瓶里，还留著一些文章。</p>
		</div>
		<a class="surface-link" href={homeUrl}>↑ 回到首页</a>
	</header>
	<div class="sea" bind:this={surface} role="application" tabindex="0" aria-label="咸鱼探索区" aria-describedby="ocean-instructions" onkeydown={keys}>
		<svg class="ocean-scape" viewBox="0 0 800 390" preserveAspectRatio="none" aria-hidden="true">
			<defs>
				<pattern id="sea-grain" width="27" height="23" patternUnits="userSpaceOnUse">
					<path d="M4 7h1v1H4zm15 11h1v1h-1z" fill="#8fd4e1" opacity=".35"/>
				</pattern>
				<linearGradient id="sea-ray" x1="0" x2="0" y1="0" y2="1">
					<stop stop-color="#89d2e8" stop-opacity=".16" />
					<stop offset="1" stop-color="#89d2e8" stop-opacity="0" />
				</linearGradient>
			</defs>
			<path fill="url(#sea-grain)" d="M0 0h800v390H0z"/>
			<path fill="url(#sea-ray)" d="M130 0h56l185 390H259zm200 0h27l101 366h-60zm239 0h49l10 295h-37z"/>
			<path fill="#112d46" d="M0 282h46v8h52v13h55v8h64v15h75v8h118v-9h53v-11h74v-19h55v-16h97v-17h111v128H0Z"/>
			<path fill="#0d233a" d="M0 340h51v10h60v14h49v11h170v-8h78v-8h42v-9h98v-13h81v-14h81v-13h90v80H0Z"/>
			<path fill="#255269" d="M17 339h6v-30h7v-19h5v40h7v-16h5v26H17Zm706-6h7v-25h-8v-12h-7v-17h5v14h9v13h7v-44h5v53h8v-15h8v-19h5v24h-8v18h-9v10z"/>
		</svg>
		{#each bottles as bottle (bottle.post.slug)}
			<button type="button" class="bottle" class:found={selected?.slug === bottle.post.slug} style:left={`${bottle.x}%`} style:top={`${bottle.y}%`} aria-label={`墨水瓶：${bottle.post.title}`} onclick={() => { selected = bottle.post; }}>
				<svg viewBox="0 0 18 25" shape-rendering="crispEdges" aria-hidden="true">
					<path fill="#e1bf84" d="M6 0h6v5H6Z"/>
					<path fill="#8ce1d4" d="M5 5h8v6h2v2h2v10h-2v2H3v-2H1V13h2v-2h2Z"/>
					<path fill="#356a7d" d="M7 6h4v6h3v2h1v8H3v-8h2v-2h2Z"/>
					<path fill="#c7ebdb" d="M5 16h8v4H5Z"/>
				</svg>
				<span>{bottle.topic}</span>
			</button>
		{/each}
		<div class="ocean-fish" style:left={`${x}%`} style:top={`${y}%`} aria-hidden="true"><FishSprite {flipped} /></div>
	</div>
	<div class="sea-controls">
		<p id="ocean-instructions">选取海面后，用方向键或 WASD 游动，也可以直接打开墨水瓶。</p>
		<div class="dpad" role="group" aria-label="游动方向">
			{#each [["↑", "上", 0, -1], ["←", "左", -1, 0], ["↓", "下", 0, 1], ["→", "右", 1, 0]] as [symbol, label, dx, dy]}
				<button type="button" aria-label={`向${label}游`} onclick={() => move(Number(dx), Number(dy))}>{symbol}</button>
			{/each}
		</div>
	</div>
	{#if selected}
		<article class="message" aria-live="polite">
			<div><h2>{selected.title}</h2><p>{selected.description}</p></div>
			<a href={selected.url}>阅读文章 ↗</a>
			<button type="button" class="dismiss" aria-label="关闭墨水瓶" onclick={() => { selected = null; surface.focus(); }}>×</button>
		</article>
	{/if}
	{#if posts.length > positions.length}
		<button class="next" type="button" onclick={changeBatch}>探索另一片海域 ↻</button>
	{/if}
</section>

<style>
	.ocean { padding: clamp(.9rem, 3.5vw, 2.25rem); background: #0f2438; color: #eaf6f8; border-color: #315168; }
	header { display: flex; align-items: flex-start; justify-content: space-between; gap: .5rem; padding-bottom: 1.25rem; }
	header p { color: #b4d1dc; line-height: 1.55; }
	.ocean-kicker { font: .75rem/1.5 ui-monospace, monospace; letter-spacing: .16em; color: #a8e2d7; }
	.ocean-kicker span { color: #708da2; }
	h1 { font-weight: 700; font-size: clamp(1.7rem, 5vw, 3.2rem); margin: .4rem 0; }
	.surface-link, .message a, .next, .dpad button, .dismiss { color: #e7f7f8; background: #1a374e; border: 1px solid #426980; border-radius: .35rem; padding: .42rem .65rem; min-height: 2.45rem; display: inline-grid; place-items: center; white-space: nowrap; font-size: .85rem; }
	.surface-link:hover, .message a:hover, .next:hover, .dpad button:hover { background: #2b556b; }
	.sea { position: relative; isolation: isolate; overflow: hidden; min-height: 19rem; aspect-ratio: 2.35; border: 1px solid #315168; border-radius: .45rem; background: linear-gradient(#235475 0%, #173c5d 33%, #0b223a 100%); }
	.sea:focus-visible, .bottle:focus-visible { outline: 2px solid #9be8d9; outline-offset: -3px; }
	.ocean-scape { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
	.ocean-fish, .bottle { position: absolute; transform: translate(-50%, -50%); }
	.ocean-fish { width: 2.55rem; z-index: 2; pointer-events: none; transition: top .08s linear, left .08s linear; }
	.bottle { display: grid; place-items: center; gap: .15rem; padding: .22rem; border-radius: .35rem; min-width: 2.75rem; }
	.bottle svg { width: 1.05rem; filter: drop-shadow(0 0 .5rem #8dfbe7); animation: bottle-float 4s ease-in-out infinite alternate; }
	.bottle:nth-of-type(even) svg { animation-delay: -1.5s; }
	.bottle span { white-space: nowrap; overflow: hidden; max-width: 5.3rem; text-overflow: ellipsis; font: .65rem/1.25 ui-monospace, monospace; color: #d5f5ef; background: #0a2839e6; border-radius: .2rem; padding: .1rem .18rem; }
	.bottle:hover, .bottle.found { background: #8fe9d43b; }
	.sea-controls { display: flex; align-items: center; justify-content: space-between; gap: .75rem; margin-top: .85rem; flex-wrap: wrap; }
	.sea-controls p { color: #b4d1dc; font-size: .83rem; }
	.dpad { display: flex; gap: .25rem; }
	.dpad button { min-width: 2.75rem; min-height: 2.75rem; touch-action: manipulation; }
	.message { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem; margin-top: .85rem; background: #142e44; border: 1px solid #426980; padding: .7rem; border-radius: .4rem; }
	.message div { flex: 1 0 50%; }
	.message h2 { font-weight: 650; }
	.message p { color: #c5dfe6; font-size: .84rem; margin-top: .25rem; }
	.next { margin-top: .85rem; }
	:global(.other-side) .ocean { filter: grayscale(1); }
	@keyframes bottle-float { from { transform: translateY(-2px); } to { transform: translateY(3px); } }
</style>
