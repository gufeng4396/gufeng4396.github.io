const tones = ["teal", "blue", "violet", "amber", "red", "pink"] as const;

export function getTagTone(tag: string) {
	let hash = 0;
	for (const character of tag.trim().toLowerCase()) {
		hash = (hash * 31 + character.codePointAt(0)!) >>> 0;
	}
	return tones[hash % tones.length];
}
