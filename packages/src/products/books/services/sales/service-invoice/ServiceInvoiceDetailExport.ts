import { calculateServiceInvoiceTotals, serviceInvoiceEntryHasData } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceData";
import type { ServiceInvoiceLineEntry } from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { createXlsxWorkbook } from "@gr8books/frontend/shared/services/export/ModuleTableExportExcel";
import { createSimplePdf } from "@gr8books/frontend/shared/services/export/ModuleTableExportPdf";
import type { ModuleTableExportFormat } from "@gr8books/frontend/shared/types/module/module-table/ModuleTableExportTypes";
import { createCsv } from "@gr8books/frontend/shared/utils/csv.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

const TextColumnIds: ReadonlySet<string> = new Set(["description", "vatable", "vatInclusive"]);
const TotalColumnIds = ["netAmount", "discountAmount", "vatAmount", "grossAmount", "ewtAmount"] as const;

/** Header, filled service lines, and a total row for the visible columns. Empty when there is nothing to export. */
export function createServiceInvoiceDetailExportRows(entries: ServiceInvoiceLineEntry[], columns: { header: string; id: string }[]): string[][] {
	const lines = entries.filter(serviceInvoiceEntryHasData);
	if (lines.length === 0 || columns.length === 0) return [];
	const totals = calculateServiceInvoiceTotals(lines);
	const totalCells = columns.map(({ id }) => {
		const totalId = TotalColumnIds.find((candidate) => candidate === id);
		return totalId ? totals[totalId].toFixed(2) : "";
	});
	if (!totalCells[0]) totalCells[0] = "Total";

	return [
		columns.map((column) => column.header),
		...lines.map((line) =>
			columns.map(({ id }) => {
				const value = String(line[id as keyof ServiceInvoiceLineEntry] ?? "");
				return TextColumnIds.has(id) || !value.trim() ? value : String(parseMoneyNumberInput(value));
			}),
		),
		totalCells,
	];
}

export async function downloadServiceInvoiceDetails(format: ModuleTableExportFormat, rows: string[][], transactionNo: string) {
	const fileName = `${transactionNo.trim().replace(/[^A-Za-z0-9-]+/g, "-") || "service-invoice"}-details`;
	const title = `${transactionNo.trim() || "Service Invoice"} Details`;

	if (format === "csv") {
		// The byte order mark makes Excel read names such as Niño correctly.
		downloadBlob(new Blob(["\uFEFF", createCsv(rows)], { type: "text/csv;charset=utf-8" }), `${fileName}.csv`);
	} else if (format === "excel") {
		const numericColumns = rows[0].flatMap((header, index) => (["Professional Service Type", "VATable", "VATInc"].includes(header) ? [] : [index]));
		const buffer = await createXlsxWorkbook(rows, title, numericColumns);
		downloadBlob(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `${fileName}.xlsx`);
	} else {
		downloadBlob(new Blob([createSimplePdf(title, rows)], { type: "application/pdf" }), `${fileName}.pdf`);
	}
}
