<script lang="ts">
import { onMount } from "svelte";
import { readInkSetting, saveInkSetting } from "@utils/ink-settings";

export let image: string;
export let home: boolean;
export let archiveUrl: string;

const phases = {
	dawn: "清晨",
	day: "白昼",
	dusk: "黄昏",
	night: "深夜",
};
type Phase = keyof typeof phases;
type Setting = "auto" | Phase;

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

<div class="city-banner" class:home data-city-phase={phase}>
	<div class="city-backdrop" style:--city-image={`url("${image}")`} aria-hidden="true"></div>
	<div class="city-inner">
		{#if home}
			<div class="city-copy">
				<p class="city-kicker"><span></span> 一个人的墨水笔记</p>
				<h1>Mizu's <em>ink</em></h1>
				<p>在城市熄灯之前，记下还亮著的事。</p>
				<a href={archiveUrl}>翻阅归档 <span aria-hidden="true">↗</span></a>
			</div>
		{/if}
		<figure class="city-scene">
			<img src={image} alt="暮色中，一位人物坐在阳台上眺望城市" width="4000" height="3000" fetchpriority={home ? "high" : "auto"} />
			<div class="city-lights" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
		</figure>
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
	.city-banner:not(.home) .city-scene {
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
	.city-banner.home .city-inner {
		grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
		gap: clamp(1.15rem, 3vw, 4.5rem);
		padding-block: clamp(1.3rem, 2.75vw, 3rem);
	}
	.home .city-scene { justify-self: start; width: min(100%, 47rem); }
	.city-copy { min-width: 0; padding-block: 1rem; }
	.city-kicker { display: flex; align-items: center; gap: .6rem; color: #c8e3e6; font-size: .76rem; letter-spacing: .2em; }
	.city-kicker span, summary > span:first-child { width: .42rem; height: .42rem; border-radius: 50%; background: #9de2d9; box-shadow: 0 0 .8rem #8cf7dc90; }
	h1 { font: 400 clamp(3.35rem, 7.8vw, 8rem)/1 Georgia, "Times New Roman", serif; letter-spacing: -.065em; margin: .65rem 0 1rem; text-shadow: 0 .08em .8em #0c182677; }
	h1 em { color: #c1e6de; }
	.city-copy > p:nth-of-type(2) { color: #deeaeb; font-size: clamp(.88rem, 1.35vw, 1.06rem); letter-spacing: .09em; }
	.city-copy a { display: inline-flex; gap: .9rem; align-items: center; border: 1px solid #a9d3d66b; border-radius: .4rem; margin-top: 1.5rem; padding: .6rem .82rem; font-size: .85rem; color: #ecfbfb; background: #12283982; }
	.city-copy a:hover { background: #20414b; }
	.city-settings { position: absolute; right: 0; bottom: 1rem; z-index: 5; color: #f1fafb; }
	summary { cursor: pointer; display: flex; align-items: center; gap: .5rem; min-height: 2.5rem; padding: 0 .75rem; border: 1px solid #a9d3d677; border-radius: .4rem; background: #10212ce8; font-size: .78rem; }
	summary::-webkit-details-marker { display: none; }
	.city-clock { margin-left: .15rem; font-size: 1rem; }
	.clock-panel { position: absolute; right: 0; bottom: calc(100% + .35rem); width: 13rem; background: #10212c; padding: .75rem; border: 1px solid #a9d3d677; border-radius: .4rem; display: grid; gap: .45rem; font-size: .85rem; }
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
	:global(.other-side) :is(h1 em, .city-kicker) { color: #e2e2e2; }
	:global(.other-side) .city-lights { opacity: 0; }
	@media (max-width: 48rem) {
		.city-banner.home .city-inner { grid-template-columns: minmax(0, 1fr); gap: .85rem; }
		.city-copy { padding-block: .5rem 0; }
		.city-copy a { margin-top: 1rem; }
		.city-banner.home .city-scene { width: min(100%, 31rem); justify-self: center; }
		.city-settings { bottom: 1.2rem; right: .35rem; }
		.city-banner:not(.home) .city-inner { padding-block: .6rem; }
	}
</style>
