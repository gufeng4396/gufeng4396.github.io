<script lang="ts">
export let flipped = false;
</script>

<svg viewBox="0 0 24 13" shape-rendering="crispEdges" aria-hidden="true" class:flipped>
	<path fill="#193641" d="M0 2h3v2h3V3h3V1h8v1h3v2h2v2h2v3h-2v2h-3v1H8v-1H5V9H3v2H0Z"/>
	<path fill="#84bdbe" d="M1 4h2v2h4V4h3V2h7v1h3v2h2v4h-3v2H9V10H6V8H3v1H1Z"/>
	<path fill="#c1e2d7" d="M8 7h12v2h-2v2H9V9H8Z"/>
	<path fill="#589297" d="M9 5h5v2h-3v2H9Z"/>
	<path fill="#162c3f" d="M17 4h2v2h-2Z"/>
	<path fill="#f3e3bf" d="M1 2h2v1H1ZM3 10h1v1H3ZM20 7h2v1h-2Z"/>
</svg>

<style>
	svg { display: block; width: 100%; }
	.flipped { transform: scaleX(-1); }
</style>
