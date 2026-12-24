<script lang="ts">
import { onMount, tick } from "svelte";

let text = "ABABDABACDABABCABAB";
let pattern = "ABABCABAB";
let index = 0;
let track: HTMLDivElement;

type Step = {
	sourceIndex: number;
	patternIndex: number;
	kind: "compare" | "fallback" | "miss" | "match" | "done";
	found: number[];
	previous?: number;
};

function trace(source: string[], query: string[]) {
	const prefix = Array<number>(query.length).fill(0);
	for (let i = 1, length = 0; i < query.length; i++) {
		while (length > 0 && query[i] !== query[length]) length = prefix[length - 1];
		if (query[i] === query[length]) length++;
		prefix[i] = length;
	}
	const steps: Step[] = [];
	let found: number[] = [];
	if (!query.length) return { prefix, steps };
	let i = 0;
	let j = 0;
	while (i < source.length) {
		steps.push({ sourceIndex: i, patternIndex: j, kind: "compare", found });
		if (source[i] === query[j]) {
			i++;
			j++;
			if (j === query.length) {
				found = [...found, i - j];
				steps.push({ sourceIndex: i - 1, patternIndex: j - 1, kind: "match", found });
				j = prefix[j - 1];
			}
		} else if (j > 0) {
			const previous = j;
			j = prefix[j - 1];
			steps.push({ sourceIndex: i, patternIndex: j, kind: "fallback", found, previous });
		} else {
			steps.push({ sourceIndex: i, patternIndex: j, kind: "miss", found });
			i++;
		}
	}
	steps.push({ sourceIndex: source.length, patternIndex: j, kind: "done", found });
	return { prefix, steps };
}

$: source = Array.from(text).slice(0, 80);
$: query = Array.from(pattern).slice(0, 32);
$: result = trace(source, query);
$: step = result.steps[index];
$: message = describe(step);
$: if (step) void showComparison(step);

async function showComparison(current: Step) {
	await tick();
	if (!track || current.kind === "done") return;
	const character = track.querySelector<HTMLElement>(".row:first-child .current");
	if (!character) return;
	const viewport = track.getBoundingClientRect();
	const position = character.getBoundingClientRect();
	if (position.left < viewport.left || position.right > viewport.right) {
		track.scrollLeft += position.left - viewport.left - viewport.width / 3;
	}
}

function describe(current: Step | undefined) {
	if (!current) return "请输入模式串。";
	const { kind, sourceIndex, patternIndex, previous, found } = current;
	const notes = {
		compare: `比较主串 [${sourceIndex}] 与模式串 [${patternIndex}]。`,
		fallback: `失配。主串仍在 [${sourceIndex}]，模式串由 [${previous}] 回退到 [${patternIndex}]。`,
		miss: "失配且没有可沿用的前缀。主串前进一格。",
		match: `找到完整匹配，起点为 [${found.at(-1)}]。`,
		done: found.length ? `搜寻完成。所有匹配起点：${found.join("、")}。` : "搜寻完成，没有匹配。",
	};
	return notes[kind];
}

let ready = false;
onMount(() => { ready = true; });
</script>

<fieldset class="lab-demo" disabled={!ready}>
	<div class="lab-fields">
		<label>主串<input class="ink-input" bind:value={text} maxlength="80" oninput={() => { index = 0; }} /></label>
		<label>模式串<input class="ink-input" bind:value={pattern} maxlength="32" oninput={() => { index = 0; }} /></label>
	</div>
	<div class="prefix"><strong>最长相同前后缀长度</strong> <code>{result.prefix.join(" · ") || "—"}</code></div>
	<div class="track" bind:this={track} tabindex="0" role="region" aria-label="字元比对表">
		<div class="row" role="group" aria-label="主串排列">
			{#each source as character, i}
				<span class:current={i === step?.sourceIndex} class:matched={step?.found.some((at) => i >= at && i < at + query.length)}>{character}</span>
			{/each}
		</div>
		<div class="row" role="group" aria-label="模式串排列" style:--offset={step ? Math.max(0, step.sourceIndex - step.patternIndex) : 0}>
			{#each query as character, i}
				<span class:current={i === step?.patternIndex && step.kind !== "done"}>{character}</span>
			{/each}
		</div>
	</div>
	<p class="lab-status" role="status">{message}</p>
	<div class="lab-buttons">
		<button type="button" class="ink-button" onclick={() => { index = 0; }} disabled={!index}>重置</button>
		<button type="button" class="ink-button" onclick={() => { index--; }} disabled={!index}>上一步</button>
		<button type="button" class="ink-button" onclick={() => { index++; }} disabled={index >= result.steps.length - 1}>下一步</button>
		<output>{result.steps.length ? index + 1 : 0} / {result.steps.length}</output>
	</div>
</fieldset>

<style>
	.prefix { display: flex; align-items: baseline; gap: .45rem; flex-wrap: wrap; font-size: .82rem; margin-top: .6rem; }
	.prefix code { color: var(--ink-accent); overflow-wrap: anywhere; }
	.track { --cell: 1.85rem; margin-block: .65rem; overflow-x: auto; padding: .4rem; background: var(--ink-wash); border: 1px solid var(--ink-line); border-radius: .35rem; }
	.row { display: flex; width: max-content; padding-left: calc(var(--offset, 0) * var(--cell)); min-height: 1.85rem; }
	.row + .row { margin-top: .28rem; }
	.row span { display: grid; place-items: center; width: var(--cell); height: var(--cell); border: 1px solid var(--ink-line); background: var(--card-bg); font: .85rem ui-monospace, monospace; white-space: pre; }
	.row span.current { outline: 2px solid var(--ink-accent); outline-offset: -2px; }
	.row span.matched { background: var(--ink-accent); color: var(--card-bg); }
	.row span.current.matched { outline-color: var(--card-bg); }
</style>
