<script lang="ts">
import { onMount } from "svelte";
import { readInkSetting, saveInkSetting } from "@utils/ink-settings";

export let image: string;
export let home: boolean;
export let archiveUrl: string;

const phases = {
	dawn: "清晨",
	day: "白晝",
	dusk: "黃昏",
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
	<img src={image} alt="" fetchpriority={home ? "high" : "auto"} />
	<div class="city-shade"></div>
	<div class="city-lights" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
	<div class="city-inner">
		{#if home}
			<div class="city-copy">
				<p class="city-kicker"><span></span> 一個人的墨水筆記</p>
				<h1>Mizu's <em>ink</em></h1>
				<p>在城市熄燈之前，記下還亮著的事。</p>
				<a href={archiveUrl}>翻閱歸檔 <span aria-hidden="true">↗</span></a>
			</div>
		{/if}
		<details bind:this={panel} class="city-settings" onkeydown={(event) => {
			if (event.key === "Escape") {
				panel.open = false;
				panel.querySelector("summary")?.focus();
			}
		}}>
			<summary aria-label={`窗邊時鐘，${phases[phase]}`}><span aria-hidden="true"></span>{phases[phase]} <span class="city-clock" aria-hidden="true">◷</span></summary>
			<div class="clock-panel">
				<label for="city-time">窗邊時鐘</label>
				<select id="city-time" bind:value={setting} onchange={changeTime}>
					<option value="auto">跟隨本地時間</option>
					{#each Object.entries(phases) as [value, label]}
						<option {value}>{label}</option>
					{/each}
				</select>
				<label class="motion-label"><input type="checkbox" bind:checked={still} onchange={changeMotion} /> 關閉動態效果</label>
			</div>
		</details>
	</div>
</div>

<style>
	.city-banner { position: relative; isolation: isolate; color: #fff; background: #162c3a; min-height: 9rem; display: grid; }
	.city-banner.home { min-height: clamp(24rem, 53vw, 35rem); }
	img, .city-shade, .city-lights { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
	img { object-fit: cover; object-position: center 57%; transition: filter 1.35s ease; filter: var(--city-filter); }
	.city-banner.home img { object-position: center 55%; }
	.city-shade { background: linear-gradient(90deg,#08131ff2 0%,#0c1c2cc7 22%,#0c1c2c40 58%,#111c2433 100%), linear-gradient(0deg,#0e1b25ba,transparent 48%); }
	.city-banner:not(.home) .city-shade { background: linear-gradient(90deg,#10233088,#0c1c2c35),linear-gradient(0deg,#0e1b25aa,transparent); }
	.city-banner[data-city-phase="dawn"] { --city-filter: brightness(1.43) saturate(.88) sepia(.19) hue-rotate(-10deg) contrast(1); }
	.city-banner[data-city-phase="day"] { --city-filter: brightness(1.67) saturate(.78) sepia(0) hue-rotate(0deg) contrast(.94); }
	.city-banner[data-city-phase="dusk"] { --city-filter: brightness(1.32) saturate(1.14) sepia(.12) hue-rotate(-14deg) contrast(1); }
	.city-banner[data-city-phase="night"] { --city-filter: brightness(.96) saturate(.92) sepia(0) hue-rotate(8deg) contrast(1); }
	.city-inner { width: min(100% - 3rem, var(--page-width)); margin-inline: auto; display: grid; align-items: center; position: relative; padding-block: 1.25rem; }
	.city-copy { padding-block: 1.4rem 2.2rem; }
	.city-kicker { display: flex; align-items: center; gap: .6rem; color: #c8e3e6; font-size: .76rem; letter-spacing: .2em; }
	.city-kicker span, summary > span:first-child { width: .42rem; height: .42rem; border-radius: 50%; background: #9de2d9; box-shadow: 0 0 .8rem #8cf7dc90; }
	h1 { font: 400 clamp(4rem, 9vw, 8rem)/1 Georgia, "Times New Roman", serif; letter-spacing: -.065em; margin: .65rem 0 1rem; text-shadow: 0 .08em .8em #0c182677; }
	h1 em { color: #c1e6de; }
	.city-copy > p:nth-of-type(2) { color: #deeaeb; font-size: clamp(.88rem, 1.35vw, 1.06rem); letter-spacing: .09em; }
	.city-copy a { display: inline-flex; gap: .9rem; align-items: center; border: 1px solid #a9d3d66b; border-radius: .4rem; margin-top: 1.5rem; padding: .6rem .82rem; font-size: .85rem; color: #ecfbfb; background: #12283982; }
	.city-copy a:hover { background: #20414b; }
	.city-settings { position: absolute; right: 0; bottom: 1.15rem; z-index: 5; color: #f1fafb; }
	summary { cursor: pointer; display: flex; align-items: center; gap: .5rem; min-height: 2.5rem; padding: 0 .75rem; border: 1px solid #a9d3d677; border-radius: .4rem; background: #10212ce8; font-size: .78rem; }
	summary::-webkit-details-marker { display: none; }
	.city-clock { margin-left: .15rem; font-size: 1rem; }
	.clock-panel { position: absolute; right: 0; bottom: calc(100% + .35rem); width: 13rem; background: #10212c; padding: .75rem; border: 1px solid #a9d3d677; border-radius: .4rem; display: grid; gap: .45rem; font-size: .85rem; }
	.city-banner:not(.home) .clock-panel { bottom: auto; top: calc(100% + .35rem); }
	select { border: 1px solid #a9d3d677; border-radius: .3rem; padding: .35rem; color: inherit; background: #1d3848; }
	.motion-label { display: flex; align-items: center; gap: .4rem; }
	.city-lights { opacity: 0; transition: opacity 1s; overflow: hidden; }
	[data-city-phase="night"] .city-lights { opacity: 1; }
	i { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: #fff2c0; box-shadow: 0 0 .55rem .14rem #fbd97e; animation: window-light 7s ease-in-out infinite alternate; opacity: .2; }
	i:nth-child(1) { left: 62%; top: 78%; }
	i:nth-child(2) { left: 65%; top: 82%; animation-delay: -2s; }
	i:nth-child(3) { left: 71%; top: 77%; animation-delay: -4s; }
	i:nth-child(4) { left: 76%; top: 69%; animation-delay: -3s; }
	i:nth-child(5) { left: 57%; top: 84%; animation-delay: -6s; }
	@keyframes window-light { from { opacity: .12; } to { opacity: .85; } }
	:global(.other-side) img { filter: grayscale(1) contrast(1.18) brightness(1.12); }
	:global(.other-side) .city-shade { background: linear-gradient(90deg,#111e,#1117 55%,#1112), radial-gradient(#eee4 1px, transparent 1px); background-size: auto, 5px 5px; }
	:global(.other-side) h1 { font-family: inherit; letter-spacing: -.08em; }
	:global(.other-side) :is(h1 em, .city-kicker) { color: #e2e2e2; }
	:global(.other-side) .city-lights { opacity: 0; }
	@media (max-width: 40rem) {
		.city-inner { width: calc(100% - 2rem); }
		.city-banner.home { min-height: 22rem; }
		.city-banner.home img { object-position: 58% 55%; }
	}
</style>
