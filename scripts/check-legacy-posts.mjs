import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const legacyPaths = JSON.parse(
	await readFile(new URL("../src/legacy-paths.json", import.meta.url), "utf8"),
);
const legacyAliases = JSON.parse(
	await readFile(new URL("../src/legacy-aliases.json", import.meta.url), "utf8"),
);

const dist = new URL("../dist/", import.meta.url);
for (const path of Object.values(legacyPaths)) {
	const html = await readFile(new URL(`.${path}index.html`, dist), "utf8");
	assert.ok(html.includes('id="post-container"'), `Missing article at ${path}`);
	assert.ok(!/<meta[^>]*http-equiv=["']?refresh/i.test(html), `Redirect at ${path}`);
}

for (const [alias, slug] of Object.entries(legacyAliases)) {
	const html = await readFile(new URL(`.${alias}index.html`, dist), "utf8");
	assert.ok(html.includes(`url=${legacyPaths[slug]}`), `Wrong redirect at ${alias}`);
}

console.log(`Verified ${Object.keys(legacyPaths).length} legacy articles and ${Object.keys(legacyAliases).length} older aliases.`);
