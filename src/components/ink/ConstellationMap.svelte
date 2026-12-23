<script lang="ts">
import type { ExplorablePost } from "@utils/explorable-posts";

export let posts: ExplorablePost[] = [];

type Star = ExplorablePost & { x: number; y: number };
type Cluster = { name: string; x: number; y: number; labelY: number; stars: Star[] };

const field = Array.from({ length: 55 }, (_, index) => ({
	x: (index * 37.453 + 11) % 100,
	y: (index * 29.479 + 3) % 100,
	r: index % 5 === 0 ? .22 : .11,
}));

let category = "";
let active: Star | null = null;
let scale = 1;
let offset = { x: 0, y: 0 };
let drag: { id: number; startX: number; startY: number; x: number; y: number } | null = null;

function layout(list: ExplorablePost[]): Cluster[] {
	const byCategory = new Map<string, ExplorablePost[]>();
	for (const post of list) {
		const name = post.category || "未分類";
		byCategory.set(name, [...(byCategory.get(name) || []), post]);
	}
	const columns = Math.ceil(Math.sqrt(byCategory.size));
	const rows = Math.ceil(byCategory.size / columns);
	return Array.from(byCategory, ([name, members], index) => {
		const x = ((index % columns) + .5) * 100 / columns;
		const y = (Math.floor(index / columns) + .45) * 100 / rows;
		const radiusX = Math.min(21, 29 / columns);
		const radiusY = Math.min(18, 30 / rows);
		const stars = members.map((post, i) => {
			const angle = i * Math.PI * 2 / members.length - Math.PI / 2;
			return {
				...post,
				x: x + (members.length > 1 ? Math.cos(angle) * radiusX : 0),
				y: y + (members.length > 1 ? Math.sin(angle) * radiusY : 0),
			};
		});
		return { name, x, y, labelY: Math.max(...stars.map((star) => star.y)) + 6, stars };
	});
}

$: clusters = layout(posts);
$: visible = clusters.filter((cluster) => !category || cluster.name === category);
$: stars = visible.flatMap((cluster) => cluster.stars);
$: tagLinks = stars.flatMap((star, i) => stars.slice(i + 1)
	.filter((next) => next.tags.some((tag) => star.tags.includes(tag)))
	.map((next) => [star, next]));

function reset() {
	offset = { x: 0, y: 0 };
	scale = 1;
}

function pan(x: number, y: number) {
	offset = { x: Math.max(-540, Math.min(540, x)), y: Math.max(-430, Math.min(430, y)) };
}

function zoom(amount: number) {
	scale = Math.min(2.6, Math.max(.8, Number((scale + amount).toFixed(1))));
}

function startDrag(event: PointerEvent) {
	if (event.button !== 0 || (event.target instanceof Element && event.target.closest("button"))) return;
	drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, ...offset };
	(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
}

function moveDrag(event: PointerEvent) {
	if (drag?.id !== event.pointerId) return;
	pan(drag.x + event.clientX - drag.startX, drag.y + event.clientY - drag.startY);
}

function endDrag(event: PointerEvent) {
	if (drag?.id === event.pointerId) drag = null;
}

function keyboard(event: KeyboardEvent) {
	if (event.target !== event.currentTarget) return;
	const steps: Record<string, [number, number]> = { ArrowLeft: [-35, 0], ArrowRight: [35, 0], ArrowUp: [0, -35], ArrowDown: [0, 35] };
	const step = steps[event.key];
	if (step) pan(offset.x + step[0], offset.y + step[1]);
	else if (event.key === "+" || event.key === "=") zoom(.3);
	else if (event.key === "-") zoom(-.3);
	else if (event.key === "Escape") { active = null; reset(); }
	else return;
	event.preventDefault();
}
</script>

<div class="atlas">
	<div class="atlas-controls">
		<label for="star-category">分類</label>
		<select id="star-category" class="ink-input" bind:value={category} onchange={() => { active = null; reset(); }}>
			<option value="">所有星座</option>
			{#each clusters as cluster (cluster.name)}
				<option value={cluster.name}>{cluster.name}</option>
			{/each}
		</select>
		<div class="zoom" role="group" aria-label="星圖縮放">
			<button class="ink-button" type="button" aria-label="縮小星圖" onclick={() => zoom(-.3)} disabled={scale <= .8}>−</button>
			<output aria-label="縮放比例">{Math.round(scale * 100)}%</output>
			<button class="ink-button" type="button" aria-label="放大星圖" onclick={() => zoom(.3)} disabled={scale >= 2.6}>+</button>
			<button class="ink-button" type="button" onclick={reset}>重置</button>
		</div>
	</div>
	<p id="star-help" class="ink-muted">拖曳或用方向鍵移動星圖。選取星體可閱讀文章提要。</p>
	<div class="sky" class:dragging={!!drag} role="application" tabindex="0" aria-label="文章星圖" aria-describedby="star-help"
		onpointerdown={startDrag} onpointermove={moveDrag} onpointerup={endDrag} onpointercancel={endDrag} onlostpointercapture={endDrag} onkeydown={keyboard}>
		<div class="sky-world" style:transform={`translate(${offset.x}px, ${offset.y}px) scale(${scale})`}>
			<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
				{#each field as point}<circle cx={point.x} cy={point.y} r={point.r} class="dust" />{/each}
				{#each visible as cluster (cluster.name)}
					{#if cluster.stars.length > 1}
						{#each cluster.stars as star (star.slug)}
							<line x1={cluster.x} y1={cluster.y} x2={star.x} y2={star.y} class="cluster-line" vector-effect="non-scaling-stroke" />
						{/each}
					{/if}
				{/each}
				{#each tagLinks as [left, right]}
					<line x1={left.x} y1={left.y} x2={right.x} y2={right.y} class="tag-line" vector-effect="non-scaling-stroke" />
				{/each}
			</svg>
			{#each visible as cluster (cluster.name)}
				<span class="cluster-name" style:left={`${cluster.x}%`} style:top={`${cluster.labelY}%`}>{cluster.name}</span>
				{#each cluster.stars as star (star.slug)}
					<button type="button" class="star" style:left={`${star.x}%`} style:top={`${star.y}%`}
						aria-label={star.title} aria-pressed={active?.slug === star.slug} title={star.title} onclick={() => active = star}><span aria-hidden="true">✦</span></button>
				{/each}
			{/each}
		</div>
	</div>
	{#if active}
		<article class="star-card ink-card" aria-live="polite">
			<div>
				<p class="ink-kicker"><time datetime={active.date}>{active.date}</time>{active.category ? ` · ${active.category}` : ""}</p>
				<h2>{active.title}</h2><p class="ink-muted">{active.description}</p>
			</div>
			<a class="ink-button" href={active.url}>閱讀文章 ↗</a>
			<button class="ink-button" type="button" onclick={() => { active = null; }}>關閉</button>
		</article>
	{/if}
</div>
