const day = 86_400_000;

export function getPaperAge(date: Date, now = Date.now()) {
	const days = Math.max(0, (now - date.getTime()) / day);
	if (days < 30) return "fresh";
	if (days < 365) return "warm";
	if (days < 1095) return "worn";
	return "archive";
}

export const paperLabels = {
	fresh: "新紙",
	warm: "微黃",
	worn: "舊紙",
	archive: "檔案",
};
