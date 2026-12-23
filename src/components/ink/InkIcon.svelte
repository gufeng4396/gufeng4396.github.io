<script lang="ts">
const paths = {
	search: "M20 20l-4-4m2-5.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z",
	sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5m-2 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z",
	moon: "M20.7 15A8.4 8.4 0 0 1 9 3.3 9 9 0 1 0 20.7 15Z",
	auto: "M12 3a9 9 0 1 1 0 18m0-18a9 9 0 1 0 0 18m0-18v18m0-13 6 4m-6 0 6 4m-6 0 4 3",
	reset: "M4 9a8 8 0 1 1 1 8M4 4v5h5",
	right: "m9 5 7 7-7 7",
};
export let icon: keyof typeof paths;
let className = "";
export { className as class };
</script>

<svg class={className} width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" fill="none"
	stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
	<path d={paths[icon]} />
</svg>
