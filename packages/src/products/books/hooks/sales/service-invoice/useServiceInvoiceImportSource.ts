import { useMemo, useState } from "react";
import {
	formatServiceInvoiceImportText,
	getServiceInvoiceImportTableError,
	parseServiceInvoiceImportText,
	readServiceInvoiceImportFile,
	suggestServiceInvoiceImportMapping,
	type ServiceInvoiceImportField,
	type ServiceInvoiceImportFieldId,
	type ServiceInvoiceImportMapping,
} from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceImportData";
import { getErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/** Uploaded or pasted table and its column mapping, for the Service Invoice line import and list upload. */
export function useServiceInvoiceImportSource(fields: ServiceInvoiceImportField[]) {
	const [text, setTextState] = useState("");
	const [rows, setRows] = useState<string[][]>([]);
	const [mapping, setMapping] = useState<ServiceInvoiceImportMapping>({});
	const [fileError, setFileError] = useState("");
	const tableError = useMemo(() => (rows.length ? getServiceInvoiceImportTableError(rows, mapping, fields) : ""), [fields, mapping, rows]);

	function applyRows(nextRows: string[][], nextText: string) {
		const hasSameHeaders = rows.length > 0 && JSON.stringify(rows[0]) === JSON.stringify(nextRows[0]);
		setTextState(nextText);
		setRows(nextRows);
		// Editing a cell must not undo a mapping the user changed.
		if (!hasSameHeaders) setMapping(suggestServiceInvoiceImportMapping(nextRows[0] ?? [], fields));
		setFileError("");
	}

	async function readFile(file: File) {
		try {
			const nextRows = await readServiceInvoiceImportFile(file);
			applyRows(nextRows, formatServiceInvoiceImportText(nextRows));
		} catch (error) {
			applyRows([], "");
			setFileError(getErrorMessage(error, "Unable to read the file."));
		}
	}

	return {
		error: fileError || tableError,
		isReady: rows.length > 0 && !tableError,
		mapping,
		readFile,
		rows,
		setColumn: (id: ServiceInvoiceImportFieldId, index: number) => setMapping((current) => ({ ...current, [id]: index < 0 ? undefined : index })),
		setText: (value: string) => applyRows(parseServiceInvoiceImportText(value), value),
		text,
	};
}

export type ServiceInvoiceImportSource = ReturnType<typeof useServiceInvoiceImportSource>;
