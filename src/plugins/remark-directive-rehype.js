import { h } from "hastscript";
import { visit } from "unist-util-visit";

const labelColors = new Set(["teal", "blue", "violet", "amber", "red", "pink"]);

export function parseDirectiveNode() {
	return (tree, { _data }) => {
		visit(tree, (node) => {
			if (
				node.type === "containerDirective" ||
				node.type === "leafDirective" ||
				node.type === "textDirective"
			) {
				// biome-ignore lint/suspicious/noAssignInExpressions: <check later>
				const data = node.data || (node.data = {});
				if (node.type === "textDirective" && node.name === "label") {
					const color = node.attributes?.color;
					data.hName = "mark";
					data.hProperties = {
						className: ["ink-tone", "ink-label"],
						"data-tone": labelColors.has(color) ? color : "default",
					};
					return;
				}
				node.attributes = node.attributes || {};
				if (
					node.children.length > 0 &&
					node.children[0].data &&
					node.children[0].data.directiveLabel
				) {
					// Add a flag to the node to indicate that it has a directive label
					node.attributes["has-directive-label"] = true;
				}
				const hast = h(node.name, node.attributes);

				data.hName = hast.tagName;
				data.hProperties = hast.properties;
			}
		});
	};
}
