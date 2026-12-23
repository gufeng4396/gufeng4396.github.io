<script lang="ts">
import { onMount } from "svelte";
type Node = {
	label: string;
	left?: Node;
	right?: Node;
};
type Order = "pre" | "in" | "post" | "level";

const trees: Record<string, Node> = {
	full: { label: "A", left: { label: "B", left: { label: "D" }, right: { label: "E" } }, right: { label: "C", left: { label: "F" }, right: { label: "G" } } },
	uneven: { label: "A", left: { label: "B", right: { label: "D" } }, right: { label: "C", right: { label: "E", left: { label: "F" } } } },
};
const orders = {
	pre: "前序 · 根 → 左 → 右",
	in: "中序 · 左 → 根 → 右",
	post: "後序 · 左 → 右 → 根",
	level: "層序 · 由上而下",
};
let preset = "full";
let order: Order = "pre";
let step = 0;

function depthFirst(node: Node | undefined, method: Exclude<Order, "level">): string[] {
	if (!node) return [];
	const left = depthFirst(node.left, method);
	const right = depthFirst(node.right, method);
	if (method === "pre") return [node.label, ...left, ...right];
	if (method === "post") return [...left, ...right, node.label];
	return [...left, node.label, ...right];
}

function traverse(root: Node, method: Order) {
	if (method !== "level") return depthFirst(root, method);
	const queue = [root];
	for (const node of queue) {
		if (node.left) queue.push(node.left);
		if (node.right) queue.push(node.right);
	}
	return queue.map((node) => node.label);
}

function plot(node: Node, x = 160, y = 27, gap = 78, parent?: { x: number; y: number }) {
	const item = { ...node, x, y, parent };
	const nodes: typeof item[] = [item];
	if (node.left) nodes.push(...plot(node.left, x - gap, y + 45, gap / 2, item));
	if (node.right) nodes.push(...plot(node.right, x + gap, y + 45, gap / 2, item));
	return nodes;
}

$: sequence = traverse(trees[preset], order);
$: points = plot(trees[preset]);
$: visited = sequence.slice(0, step);

let ready = false;
onMount(() => { ready = true; });
</script>

<fieldset class="lab-demo" disabled={!ready}>
	<div class="lab-fields">
		<label>樹形<select class="ink-input" bind:value={preset} onchange={() => { step = 0; }}>
			<option value="full">完整二叉樹</option><option value="uneven">非對稱二叉樹</option>
		</select></label>
		<label>遍歷順序<select class="ink-input" bind:value={order} onchange={() => { step = 0; }}>
			{#each Object.entries(orders) as [value, label]}<option {value}>{label}</option>{/each}
		</select></label>
	</div>
	<svg viewBox="0 0 320 190" role="img" aria-label={`二叉樹示意圖：${preset === "full" ? "A 的子節點是 B、C；B 的子節點是 D、E；C 的子節點是 F、G" : "A 的子節點是 B、C；D 是 B 的右節點；E 是 C 的右節點；F 是 E 的左節點"}`}>
		{#each points as node (node.label)}
			{#if node.parent}<line x1={node.parent.x} y1={node.parent.y} x2={node.x} y2={node.y} />{/if}
		{/each}
		{#each points as node (node.label)}
			<g class:visited={visited.includes(node.label)} class:active={node.label === visited.at(-1)}>
				<circle cx={node.x} cy={node.y} r="13" /><text x={node.x} y={node.y}>{node.label}</text>
			</g>
		{/each}
	</svg>
	<p class="lab-status" role="status">已訪問：{visited.join(" → ") || "尚未開始"}{step === sequence.length ? "（完成）" : ""}</p>
	<div class="lab-buttons">
		<button type="button" class="ink-button" onclick={() => { step = 0; }} disabled={!step}>重置</button>
		<button type="button" class="ink-button" onclick={() => { step--; }} disabled={!step}>上一步</button>
		<button type="button" class="ink-button" onclick={() => { step++; }} disabled={step >= sequence.length}>下一步</button>
		<output>{step} / {sequence.length}</output>
	</div>
</fieldset>

<style>
	svg { width: 100%; max-height: 20rem; margin: .6rem 0; background: var(--ink-wash); border: 1px solid var(--ink-line); border-radius: .35rem; }
	line { stroke: var(--ink-muted); stroke-width: 1; }
	circle { fill: var(--card-bg); stroke: var(--ink-muted); stroke-width: 1; }
	text { fill: var(--ink-fg); text-anchor: middle; dominant-baseline: central; font: .72rem ui-monospace, monospace; }
	.visited circle { stroke-width: 2; stroke: var(--ink-accent); }
	.active circle { fill: var(--ink-accent); }
	.active text { fill: var(--card-bg); }
</style>
