export const maxBookBytes = 12 * 1024 * 1024;
const maxChapterBytes = 2 * 1024 * 1024;
const bookOrigin = "https://book.invalid";

const allowedTags = new Set([
	"h1", "h2", "h3", "h4", "h5", "h6", "p", "blockquote", "br", "hr",
	"ol", "ul", "li", "strong", "b", "em", "i", "u", "small", "sup", "sub",
	"ruby", "rt", "rp", "pre", "code", "div", "section", "span",
]);
const blockedTags = new Set(["script", "style", "iframe", "svg", "object", "head", "audio", "video"]);

interface Chapter {
	title: string;
	html: string;
}

function parseXml(xml: string) {
	const doc = new DOMParser().parseFromString(xml, "application/xml");
	if (doc.getElementsByTagName("parsererror").length) throw new Error("檔案包含無法讀取的 XHTML 或 XML。");
	return doc;
}

function resolvePath(base: string, href: string) {
	const path = new URL(href, `${bookOrigin}/${base}`);
	if (path.origin !== bookOrigin) throw new Error("章節不在這本 EPUB 檔案內。");
	return decodeURIComponent(path.pathname.slice(1));
}

function chapterMarkup(body: Element) {
	const container = document.createElement("div");
	const pending: { node: globalThis.Node; parent: HTMLElement }[] = Array.from(body.childNodes).reverse().map((node) => ({ node, parent: container }));
	while (pending.length) {
		const { node, parent } = pending.pop()!;
		if (node.nodeType === Node.TEXT_NODE) {
			parent.append(document.createTextNode(node.textContent || ""));
			continue;
		}
		if (!(node instanceof Element)) continue;
		const tag = node.localName.toLowerCase();
		if (blockedTags.has(tag)) continue;
		const element = allowedTags.has(tag) ? document.createElement(tag) : parent;
		if (element !== parent) parent.append(element);
		for (let i = node.childNodes.length - 1; i >= 0; i--) {
			pending.push({ node: node.childNodes[i], parent: element });
		}
	}
	return container.innerHTML;
}

export async function readEpub(file: File) {
	if (file.size > maxBookBytes) throw new Error("請選擇 12 MB 之內的 EPUB。");
	const { unzipSync, strFromU8 } = await import("fflate");
	let includedBytes = 0;
	const files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
		filter(entry) {
			if (!/\.(xml|opf|xhtml|html|htm)$/i.test(entry.name)) return false;
			if (entry.originalSize > maxChapterBytes) return false;
			includedBytes += entry.originalSize;
			if (includedBytes > maxBookBytes) throw new Error("解壓後的章節文字超過 12 MB。");
			return true;
		},
	});
	const read = (path: string) => {
		if (!Object.hasOwn(files, path)) throw new Error("EPUB 缺少所需的章節或書籍索引。");
		return parseXml(strFromU8(files[path]));
	};
	const container = read("META-INF/container.xml");
	const rootfile = container.getElementsByTagNameNS("*", "rootfile")[0]?.getAttribute("full-path");
	if (!rootfile) throw new Error("找不到 EPUB 的書籍索引。");
	const packagePath = resolvePath("", rootfile);
	const book = read(packagePath);
	const title = book.getElementsByTagNameNS("*", "title")[0]?.textContent?.trim() || file.name;
	const manifest = new Map(Array.from(book.getElementsByTagNameNS("*", "item"))
		.filter((item) => /^(application\/xhtml\+xml|text\/html)$/.test(item.getAttribute("media-type") || ""))
		.map((item) => [item.getAttribute("id"), item.getAttribute("href")]));
	const spine = Array.from(book.getElementsByTagNameNS("*", "itemref"));
	const chapters: Chapter[] = [];
	for (const entry of spine) {
		if (entry.getAttribute("linear") === "no") continue;
		const href = manifest.get(entry.getAttribute("idref"));
		if (!href) continue;
		const doc = read(resolvePath(packagePath, href));
		const body = doc.getElementsByTagNameNS("*", "body")[0];
		if (!body?.textContent?.trim()) continue;
		chapters.push({
			title: doc.getElementsByTagNameNS("*", "title")[0]?.textContent?.trim() || `第 ${chapters.length + 1} 章`,
			html: chapterMarkup(body),
		});
	}
	if (!chapters.length) throw new Error("這本 EPUB 沒有可預覽的文字章節。");
	return { title, chapters };
}

export function renderReadingPage(markup: string, colors: { background: string; ink: string }, fontSize: number, lineSpacing: number, measure: number) {
	return `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<style>
html { color: ${colors.ink}; background: ${colors.background}; }
body { box-sizing: border-box; max-width: ${measure}ch; margin: 0 auto; padding: 1.35em 1em; font: ${fontSize}px/${lineSpacing} Georgia, "Noto Serif CJK TC", serif; overflow-wrap: break-word; }
h1, h2, h3 { line-height: 1.3; }
p { margin: .8em 0; }
blockquote { border-inline-start: 2px solid currentColor; margin: .9em .4em; padding-inline-start: .75em; }
pre { white-space: pre-wrap; }
</style></head><body>${markup}</body></html>`;
}
