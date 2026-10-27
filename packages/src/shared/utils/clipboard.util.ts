export function parseClipboardRows(text: string) {
	const normalizedText = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

	return normalizedText.includes("\t")
		? normalizedText
				.split("\n")
				.map((line) => line.split("\t").map((cell) => cell.trim()))
				.filter((row) => row.some((cell) => cell !== ""))
		: parseClipboardCsvRows(normalizedText);
}

export function isTabularPaste(text: string) {
	return text.includes("\t") || /\r|\n/.test(text);
}

function parseClipboardCsvRows(text: string) {
	const rows: string[][] = [];
	let cell = "";
	let row: string[] = [];
	let isQuoted = false;

	for (let index = 0; index < text.length; index += 1) {
		const char = text[index];
		const nextChar = text[index + 1];
		if (char === '"' && isQuoted && nextChar === '"') {
			cell += '"';
			index += 1;
			continue;
		}
		if (char === '"') {
			isQuoted = !isQuoted;
			continue;
		}
		if (char === "," && !isQuoted) {
			row.push(cell.trim());
			cell = "";
			continue;
		}
		if (char === "\n" && !isQuoted) {
			row.push(cell.trim());
			rows.push(row);
			row = [];
			cell = "";
			continue;
		}
		cell += char;
	}
	row.push(cell.trim());
	rows.push(row);
	return rows.filter((currentRow) => currentRow.some((currentCell) => currentCell !== ""));
}
