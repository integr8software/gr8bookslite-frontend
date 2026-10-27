export function createCsv(rows: string[][]) {
	return rows
		.map((row) =>
			row
				.map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
				.join(","),
		)
		.join("\r\n");
}
