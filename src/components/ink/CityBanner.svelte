<script lang="ts">
import { onMount } from "svelte";
import { readInkSetting, saveInkSetting } from "@utils/ink-settings";

export let image: string;
export let full: boolean;
export let title: string;
export let subtitle: string;

const phases = {
	dawn: "清晨",
	day: "白昼",
	dusk: "黄昏",
	night: "深夜",
};
type Phase = keyof typeof phases;
type Setting = "auto" | Phase;

const stars = Array.from({ length: 38 }, (_, index) => ({
	x: 2 + (index * 37.7) % 96,
	y: 3 + (index * 19.3) % 36,
	size: index % 9 === 0 ? 3 : index % 3 === 0 ? 2 : 1.5,
	period: 3.2 + (index * 1.23) % 3.7,
	delay: -(index * .83) % 6,
}));

let phase: Phase = "dusk";
let setting: Setting = "auto";
let still = false;
let panel: HTMLDetailsElement;

function syncTime() {
	const hour = new Date().getHours();
	phase = setting !== "auto" ? setting : hour < 5 || hour >= 20 ? "night" : hour < 8 ? "dawn" : hour < 17 ? "day" : "dusk";
}

function changeTime() {
	saveInkSetting("city-time", setting);
	syncTime();
}

function changeMotion() {
	saveInkSetting("motion", still ? "off" : "on");
	document.documentElement.dataset.inkMotion = still ? "off" : "on";
}

onMount(() => {
	const stored = readInkSetting("city-time");
	if (stored && Object.hasOwn(phases, stored)) setting = stored as Phase;
	still = readInkSetting("motion") === "off";
	syncTime();
	const timer = window.setInterval(syncTime, 30_000);
	document.addEventListener("visibilitychange", syncTime);
	return () => {
		window.clearInterval(timer);
		document.removeEventListener("visibilitychange", syncTime);
	};
});
</script>

<div class="city-banner" class:full data-city-phase={phase}>
	<div class="city-backdrop" style:--city-image={`url("${image}")`} aria-hidden="true"></div>
	<div class="city-inner">
		<figure class="city-scene">
			<img src={image} alt="一位人物坐在阳台上眺望城市" width="4000" height="3000" fetchpriority={full ? "high" : "auto"} />
			{#if !full}
				<div class="city-lights" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
			{/if}
		</figure>
		{#if full}
			<div class="city-sky" aria-hidden="true">
				{#each stars as star}
					<span style:left={`${star.x}%`} style:top={`${star.y}%`} style:--star-size={`${star.size}px`}
						style:--star-period={`${star.period}s`} style:--star-delay={`${star.delay}s`}></span>
				{/each}
			</div>
			<div class="city-copy">
				<h1>{title}</h1>
				<p>{subtitle}</p>
			</div>
			<a class="city-down" href="#swup-container" data-no-swup aria-label="进入文章列表">
				<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
					<path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
				</svg>
			</a>
		{/if}
		<details bind:this={panel} class="city-settings" onkeydown={(event) => {
			if (event.key === "Escape") {
				panel.open = false;
				panel.querySelector("summary")?.focus();
			}
		}}>
			<summary aria-label={`窗边时钟，${phases[phase]}`}><span aria-hidden="true"></span>{phases[phase]} <span class="city-clock" aria-hidden="true">◷</span></summary>
			<div class="clock-panel">
				<label for="city-time">窗边时钟</label>
				<select id="city-time" bind:value={setting} onchange={changeTime}>
					<option value="auto">跟随本地时间</option>
					{#each Object.entries(phases) as [value, label]}
						<option {value}>{label}</option>
					{/each}
				</select>
				<label class="motion-label"><input type="checkbox" bind:checked={still} onchange={changeMotion} /> 关闭动态效果</label>
			</div>
		</details>
	</div>
</div>

<style>
	.city-banner {
		position: relative;
		isolation: isolate;
		color: #fff;
		background: #142632;
		border-bottom: 1px solid #526d7b40;
	}
	.city-banner.full { border-bottom: 0; }
	.city-backdrop {
		position: absolute;
		z-index: -1;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}
	.city-backdrop::before {
		content: "";
		position: absolute;
		inset: -3rem;
		background:
			linear-gradient(100deg, #0b1724f2 3%, #0c202b95 56%, #0c202bd9),
			var(--city-image) center 55% / cover no-repeat;
		filter: blur(1.9rem) var(--city-filter);
		transition: filter 1.35s ease;
	}
	.city-scene {
		position: relative;
		margin: 0;
		width: min(100%, 40rem);
		aspect-ratio: 4 / 3;
		border: 1px solid #b0d3db3b;
		border-radius: .75rem;
		overflow: hidden;
		background: #0f202b;
		box-shadow: 0 1rem 3rem #06131f85;
	}
	.city-scene img {
		width: 100%;
		height: 100%;
		display: block;
		object-fit: contain;
		filter: var(--city-filter);
		transition: filter 1.35s ease;
	}
	.city-banner:not(.full) .city-scene {
		width: min(100%, clamp(16rem, 30vw, 25rem));
		justify-self: center;
	}
	.city-lights { position: absolute; inset: 0; pointer-events: none; }
	.city-banner[data-city-phase="dawn"] { --city-filter: brightness(1.43) saturate(.88) sepia(.19) hue-rotate(-10deg) contrast(1); }
	.city-banner[data-city-phase="day"] { --city-filter: brightness(1.67) saturate(.78) sepia(0) hue-rotate(0deg) contrast(.94); }
	.city-banner[data-city-phase="dusk"] { --city-filter: brightness(1.32) saturate(1.14) sepia(.12) hue-rotate(-14deg) contrast(1); }
	.city-banner[data-city-phase="night"] { --city-filter: brightness(.96) saturate(.92) sepia(0) hue-rotate(8deg) contrast(1); }
	.city-inner {
		width: var(--page-span);
		margin-inline: auto;
		display: grid;
		align-items: center;
		position: relative;
		padding-block: clamp(.8rem, 1.55vw, 1.6rem);
	}
	.city-banner.full .city-inner {
		width: 100%;
		min-height: 100svh;
		place-items: center;
		padding: 4rem var(--page-gutter);
		padding-top: calc(4rem + var(--mizu-nav-height));
	}
	.full .city-scene {
		position: absolute;
		z-index: 0;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
		border-radius: 0;
		background: transparent;
		box-shadow: none;
	}
	.full .city-scene img { object-fit: cover; object-position: 55% 57%; }
	.full .city-inner::before {
		content: "";
		position: absolute;
		z-index: 1;
		inset: 0;
		background:
			radial-gradient(ellipse at center, #06121f46 2%, transparent 57%),
			linear-gradient(#08131e42, transparent 35%, #07132156);
		pointer-events: none;
	}
	.full .city-inner::after {
		content: "";
		position: absolute;
		z-index: 2;
		inset: auto 0 0;
		height: clamp(6rem, 21svh, 16rem);
		background-color: var(--page-bg);
		background-image: var(--page-grain);
		background-size: var(--page-grain-size);
		mask-image: linear-gradient(to bottom, transparent, #0004 32%, #000b 62%, #000 96%);
		pointer-events: none;
	}
	.city-copy { position: relative; z-index: 3; min-width: 0; text-align: center; text-shadow: 0 .12em .55em #060d18, 0 0 2rem #060d18a0; }
	h1 {
		margin: 0 0 .65rem;
		font: 400 clamp(3.2rem, 7vw, 7.3rem)/1.1 Georgia, "Times New Roman", serif;
		letter-spacing: -.052em;
	}
	.city-copy p { color: #e0eeee; font-size: clamp(.88rem, 1.5vw, 1.15rem); letter-spacing: .18em; }
	.city-down {
		position: absolute;
		z-index: 4;
		bottom: clamp(2.75rem, 7svh, 4.5rem);
		left: 50%;
		transform: translateX(-50%);
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border: 1px solid #a9d3d680;
		border-radius: 50%;
		color: #f1fafb;
		background: #10212ca6;
	}
	.city-down { transition: background-color .2s ease, border-color .2s ease; }
	.city-down:hover { background: #20414b; border-color: #b5eee4; }
	.city-down:focus-visible, summary:focus-visible { outline: 2px solid #b5eee4; outline-offset: 3px; }
	summary > span:first-child { width: .42rem; height: .42rem; border-radius: 50%; background: #9de2d9; box-shadow: 0 0 .8rem #8cf7dc90; }
	.city-sky { position: absolute; z-index: 2; inset: 0; pointer-events: none; visibility: hidden; opacity: 0; }
	[data-city-phase="night"] .city-sky { visibility: visible; opacity: 1; }
	.city-sky span {
		position: absolute;
		width: var(--star-size);
		height: var(--star-size);
		border-radius: 50%;
		background: #e5f7ff;
		box-shadow: 0 0 .48rem .055rem #a2d8fc99;
		opacity: .56;
	}
	[data-city-phase="night"] .city-sky span { animation: star-twinkle var(--star-period) ease-in-out var(--star-delay) infinite; }
	@keyframes star-twinkle { 0%, 100% { opacity: .2; } 38% { opacity: .96; } 62% { opacity: .48; } }
	@media (prefers-reduced-motion: reduce) {
		[data-city-phase="night"] .city-sky span { animation: none; }
	}
	:global([data-ink-motion="off"]) [data-city-phase="night"] .city-sky span { animation: none; }
	.full .city-settings { left: var(--page-gutter); right: auto; bottom: var(--floating-bottom); }
	.city-settings { position: absolute; right: 0; bottom: 1rem; z-index: 5; color: #f1fafb; }
	summary { cursor: pointer; display: flex; align-items: center; gap: .5rem; min-height: 2.5rem; padding: 0 .75rem; border: 1px solid #a9d3d677; border-radius: .4rem; background: #10212ce8; font-size: .78rem; }
	summary::-webkit-details-marker { display: none; }
	.city-clock { margin-left: .15rem; font-size: 1rem; }
	.clock-panel { position: absolute; right: 0; bottom: calc(100% + .35rem); width: 13rem; background: #10212c; padding: .75rem; border: 1px solid #a9d3d677; border-radius: .4rem; display: grid; gap: .45rem; font-size: .85rem; }
	.full .clock-panel { left: 0; right: auto; }
	select { border: 1px solid #a9d3d677; border-radius: .3rem; padding: .35rem; color: inherit; background: #1d3848; }
	.motion-label { display: flex; align-items: center; gap: .4rem; }
	.city-lights { opacity: 0; transition: opacity 1s; overflow: hidden; }
	[data-city-phase="night"] .city-lights { opacity: 1; }
	i { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: #fff2c0; box-shadow: 0 0 .55rem .14rem #fbd97e; animation: window-light 7s ease-in-out infinite alternate; opacity: .2; }
	i:nth-child(1) { left: 63%; top: 69%; }
	i:nth-child(2) { left: 68%; top: 72%; animation-delay: -2s; }
	i:nth-child(3) { left: 73%; top: 65%; animation-delay: -4s; }
	i:nth-child(4) { left: 77%; top: 63%; animation-delay: -3s; }
	i:nth-child(5) { left: 43%; top: 75%; animation-delay: -6s; }
	@keyframes window-light { from { opacity: .12; } to { opacity: .85; } }
	:global(.other-side) img { filter: grayscale(1) contrast(1.18) brightness(1.12); }
	:global(.other-side) .city-backdrop::before { filter: grayscale(1) blur(1.9rem); }
	:global(.other-side) .city-scene::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(#eee4 1px, transparent 1px); background-size: 5px 5px; }
	:global(.other-side) h1 { font-family: inherit; letter-spacing: -.08em; }
	:global(.other-side) .city-lights { opacity: 0; }
	@media (min-aspect-ratio: 2/1) {
		.full .city-scene {
			inset-inline: 50% auto;
			width: min(100%, 185svh);
			transform: translateX(-50%);
			mask-image: linear-gradient(90deg, transparent, #000 13%, #000 87%, transparent);
		}
	}
	@media (max-width: 48rem) {
		.city-banner:not(.full) .city-inner { padding-block: .6rem; }
		.city-settings { bottom: 1.2rem; right: .35rem; }
	}
</style>
