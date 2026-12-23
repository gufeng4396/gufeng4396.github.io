<script lang="ts">
import ArchivePanel from "@components/ArchivePanel.svelte";
import type { ExplorablePost } from "@utils/explorable-posts";
import ConstellationMap from "./ConstellationMap.svelte";

export let posts: ExplorablePost[];
let stars = false;
</script>

<section class="ink-card ink-section">
	<div class="archive-header">
		<h1 class="ink-heading">歸檔</h1>
		<div role="group" aria-label="歸檔視圖">
			<button type="button" class="ink-button" aria-pressed={!stars} onclick={() => { stars = false; }}>文章列表</button>
			<button type="button" class="ink-button" aria-pressed={stars} onclick={() => { stars = true; }}>墨跡星圖 ✦</button>
		</div>
	</div>
	{#if stars}
		<ConstellationMap {posts} />
	{:else}
		<ArchivePanel {posts} />
	{/if}
</section>

<style>
	.archive-header { display: flex; align-items: center; justify-content: space-between; gap: .8rem; flex-wrap: wrap; margin-bottom: .9rem; }
	.archive-header h1 { margin: 0; }
	.archive-header > div { display: flex; gap: .35rem; }
</style>
