export function readInkSetting(key: string) {
	try {
		return localStorage.getItem(`mizu:${key}`);
	} catch {
		return null;
	}
}

export function saveInkSetting(key: string, value: string) {
	try {
		localStorage.setItem(`mizu:${key}`, value);
	} catch {
		// Settings still apply for the current visit when storage is disabled.
	}
}
