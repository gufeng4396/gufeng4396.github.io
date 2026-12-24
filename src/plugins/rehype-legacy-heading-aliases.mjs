import { visit } from "unist-util-visit";

export function rehypeLegacyHeadingAliases(aliasesByFile) {
	return (tree, file) => {
		const aliases = file.stem && aliasesByFile[file.stem];
		if (!aliases) return;

		visit(tree, "element", (node) => {
			if (!/^h[1-6]$/.test(node.tagName)) return;
			const id = node.properties.id;
			if (typeof id !== "string" || !Object.hasOwn(aliases, id)) return;

			node.children.unshift({
				type: "element",
				tagName: "span",
				properties: {
					id: aliases[id],
					className: ["legacy-heading-anchor"],
					ariaHidden: "true",
					dataPagefindIgnore: true,
				},
				children: [],
			});
		});
	};
}
