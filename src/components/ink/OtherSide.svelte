<script lang="ts">
import { onMount, tick } from "svelte";
import { readInkSetting, saveInkSetting } from "@utils/ink-settings";

export let journalUrl: string;
let active = false;
let effect = false;
let entering = true;
let x = 0;
let y = 0;
let count = 0;
let last = 0;
let timer: number | undefined;
let exit: HTMLButtonElement;

async function toggle(source: HTMLElement) {
	if (effect) return;
	const bounds = source.getBoundingClientRect();
	x = bounds.x + bounds.width / 2;
	y = bounds.y + bounds.height / 2;
	entering = !active;
	effect = !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
		document.documentElement.dataset.inkMotion !== "off";
	const apply = () => {
		active = entering;
		document.documentElement.classList.toggle("other-side", active);
		saveInkSetting("other-side", active ? "on" : "off");
	};
	if (effect) {
		timer = window.setTimeout(() => {
			apply();
			timer = window.setTimeout(() => { effect = false; }, 525);
		}, 410);
	} else {
		apply();
	}
	if (source === exit) Array.from(document.querySelectorAll<HTMLButtonElement>("[data-ink-portrait]")).find((button) => button.offsetWidth)?.focus();
	else if (!effect && entering) {
		await tick();
		exit?.focus();
	}
}

onMount(() => {
	active = readInkSetting("other-side") === "on";
	document.documentElement.classList.toggle("other-side", active);
	const click = (event: MouseEvent) => {
		if (!(event.target instanceof Element)) return;
		const portrait = event.target.closest<HTMLElement>("[data-ink-portrait]");
		if (!portrait) return;
		const now = Date.now();
		count = now - last <= 900 ? count + 1 : 1;
		last = now;
		if (count === 3) {
			count = 0;
			void toggle(portrait);
		}
	};
	document.addEventListener("click", click);
	return () => {
		document.removeEventListener("click", click);
		window.clearTimeout(timer);
	};
});
</script>

{#if active}
	<div class="other-notice" aria-label="里世界">
		<div>
			<strong>欢迎到墨水的另一面</strong>
			<a href={journalUrl}>读里世界札记</a>
		</div>
		<button bind:this={exit} class="ink-button" type="button" onclick={() => toggle(exit)}>返回现实</button>
	</div>
{/if}

{#if effect}
	<div class="ink-transition" class:entering aria-hidden="true" style:--ink-x={`${x}px`} style:--ink-y={`${y}px`}>
		<div></div><div></div><div></div>
	</div>
{/if}

<style>
	.other-notice { position: fixed; z-index: 70; right: var(--floating-right); bottom: calc(var(--floating-bottom) + var(--floating-size) + .6rem); display: flex; align-items: center; gap: 1rem; padding: .5rem .65rem .5rem 1rem; border: 1px solid var(--ink-line); border-radius: .7rem; background: var(--card-bg); box-shadow: 0 .5rem 2rem #0003; color: var(--ink-fg); }
	.other-notice strong, .other-notice a { display: block; font-size: .8rem; }
	.other-notice a { text-decoration: underline; text-underline-offset: .18em; }
	.ink-transition { position: fixed; inset: 0; z-index: 150; pointer-events: none; animation: clear-ink .94s both; }
	.ink-transition div { position: absolute; inset: 0; background: #e8e7e4; clip-path: circle(0 at var(--ink-x) var(--ink-y)); animation: bleed .55s cubic-bezier(.43,.01,.27,1) forwards; }
	.ink-transition.entering div { background: #131416; }
	.ink-transition div:nth-child(2) { filter: contrast(.75); animation-delay: .04s; opacity: .82; }
	.ink-transition div:nth-child(3) { background-image: radial-gradient(#9996 1px, transparent 1px); background-size: 5px 5px; animation-delay: .08s; }
	@keyframes bleed { to { clip-path: circle(150vmax at var(--ink-x) var(--ink-y)); } }
	@keyframes clear-ink { 0%, 48% { opacity: 1; } 100% { opacity: 0; } }
</style>
