import { getSortedPosts } from "./content-utils";
import { formatDateToYYYYMMDD } from "./date-utils";
import { getPostUrlBySlug } from "./url-utils";

export interface ExplorablePost {
	slug: string;
	title: string;
	url: string;
	category: string | null;
	tags: string[];
	date: string;
	description: string;
}

async function loadExplorablePosts(): Promise<ExplorablePost[]> {
	const entries = (await getSortedPosts()).filter((post) => !post.data.draft);
	return Promise.all(entries.map(async (post) => {
		const { title, category, tags, published, description } = post.data;
		const { remarkPluginFrontmatter } = await post.render();
		const excerpt = String(remarkPluginFrontmatter.excerpt || "").trim();
		const summary = (description.trim() || excerpt).replace(/\s+/g, " ");
		return {
			slug: post.slug,
			title,
			url: getPostUrlBySlug(post.slug),
			category: category?.trim() || null,
			tags,
			date: formatDateToYYYYMMDD(published),
			description: summary.length > 100 ? `${summary.slice(0, 100)}…` : summary || `${formatDateToYYYYMMDD(published)} 的${category ? `「${category}」` : ""}文章。`,
		};
	}));
}

let publishedPosts: Promise<ExplorablePost[]> | undefined;

export function getExplorablePosts() {
	if (import.meta.env.DEV) return loadExplorablePosts();
	publishedPosts ??= loadExplorablePosts();
	return publishedPosts;
}
