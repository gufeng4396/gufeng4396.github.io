<script lang="ts">
import { onMount } from "svelte";
import { url } from "@utils/url-utils";
import type { ExplorablePost } from "@utils/explorable-posts";

export let posts: ExplorablePost[] = [];

let tags: string[] = [];
let categories: string[] = [];
let uncategorized = false;
let filterText = "";

onMount(() => {
	const params = new URLSearchParams(window.location.search);
	tags = params.getAll("tag");
	categories = params.getAll("category");
	uncategorized = params.has("uncategorized");
	filterText = [...categories, ...tags.map((tag) => `#${tag}`), ...(uncategorized ? ["未分类"] : [])].join(" · ");
});

$: filtered = posts.filter((post) =>
	(!tags.length || post.tags.some((tag) => tags.includes(tag))) &&
	(!categories.length || !!post.category && categories.includes(post.category)) &&
	(!uncategorized || !post.category)
);
$: years = [...new Set(filtered.map((post) => post.date.slice(0, 4)))];
</script>

{#if filterText}<p class="filter ink-muted">{filterText} · {filtered.length} 篇 <a class="ink-link" href={url("/archive/")}>清除筛选</a></p>{/if}
{#each years as year (year)}
	<h2>{year}</h2>
	<ul>
		{#each filtered.filter((post) => post.date.startsWith(year)) as post (post.slug)}
			<li>
				<a href={post.url} aria-label={post.title}>
					<time datetime={post.date}>{post.date.slice(5)}</time>
					<span>{post.title}</span>
					{#if post.tags.length}<small>#{post.tags.join(" #")}</small>{/if}
				</a>
			</li>
		{/each}
	</ul>
{:else}
	<p class="ink-muted">没有符合筛选的文章。</p>
{/each}

<style>
	h2 { font: 650 1.15rem/1.4 ui-monospace, monospace; color: var(--ink-accent); margin: 1.15rem 0 .3rem; }
	li a { display: flex; align-items: baseline; gap: .7rem; padding: .6rem .4rem; border-top: 1px solid var(--ink-line); }
	li a:hover { color: var(--ink-accent); background: var(--ink-wash); }
	time { font: .8rem ui-monospace, monospace; white-space: nowrap; color: var(--ink-muted); }
	small { color: var(--ink-muted); margin-inline-start: auto; text-align: right; font-size: .69rem; }
	.filter { font-size: .9rem; }
	.filter a { margin-inline-start: .4rem; }
	@media (max-width: 38rem) { small { display: none; } }
</style>
