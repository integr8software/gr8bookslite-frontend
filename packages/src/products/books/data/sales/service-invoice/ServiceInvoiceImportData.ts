import { createBillingInvoicePartyDetails } from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceData";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { calculateSalesInvoiceDueDate } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { parseSalesQuotationImportRows } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationImportData";
import {
	applyServiceInvoiceEwt,
	calculateServiceInvoiceTotals,
	createBlankServiceInvoiceLineEntry,
	createServiceInvoiceAccountingEntries,
	createServiceInvoiceFormValues,
	serviceInvoiceEntryHasData,
	type ServiceInvoiceAccountContext,
} from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceData";
import { resolveServiceInvoicePartyEwt } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceSetupData";
import type { PaymentTerms } from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import type { ServiceInvoiceFormValues, ServiceInvoiceLineEntry } from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import { recalculateServiceInvoiceEntry } from "@gr8books/frontend/products/books/ui/sales/service-invoice/entries/utils/ServiceInvoiceEntryRowUtils";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";

export const ServiceInvoiceImportMaximumRows = 500;

export type ServiceInvoiceImportFieldId =
	| "group" | "transactionNo" | "customerCode" | "documentDate" | "dueDate" | "terms" | "dateFrom" | "dateTo" | "customerPoNo" | "remarks"
	| "service" | "particulars" | "amount" | "quantity" | "discountPercent" | "vatable" | "vatInclusive" | "responsibilityCenter";

export type ServiceInvoiceImportField = { id: ServiceInvoiceImportFieldId; label: string; aliases: string[]; isRequired?: boolean };
export type ServiceInvoiceImportMapping = Partial<Record<ServiceInvoiceImportFieldId, number>>;

/** Columns of one service line, used by the form import and the list upload. */
export const ServiceInvoiceLineImportFields: ServiceInvoiceImportField[] = [
	{ id: "service", label: "Service", aliases: ["service name", "professional service type", "service type"], isRequired: true },
	{ id: "particulars", label: "Particulars", aliases: ["description", "details"] },
	{ id: "amount", label: "Amount", aliases: ["unit price", "price", "rate"], isRequired: true },
	{ id: "quantity", label: "Qty", aliases: ["quantity"], isRequired: true },
	{ id: "discountPercent", label: "Discount Rate", aliases: ["discount %", "discount percent"] },
	{ id: "vatable", label: "VATable", aliases: ["with vat"] },
	{ id: "vatInclusive", label: "VATInc", aliases: ["vat inclusive", "vat inc"] },
	{ id: "responsibilityCenter", label: "Responsibility Center", aliases: ["rc", "responsibility center code"] },
];

/** Columns of the list upload: the invoice header, then one service line. */
export const ServiceInvoiceUploadFields: ServiceInvoiceImportField[] = [
	{ id: "group", label: "Invoice Group", aliases: ["group", "invoice group no"], isRequired: true },
	{ id: "transactionNo", label: "SVI No.", aliases: ["service invoice no", "trans no"] },
	{ id: "customerCode", label: "Customer Code", aliases: ["party code", "customer"], isRequired: true },
	{ id: "documentDate", label: "SVI Date", aliases: ["document date", "invoice date", "date"], isRequired: true },
	{ id: "dueDate", label: "Due Date", aliases: [] },
	{ id: "terms", label: "Terms", aliases: ["terms of payment", "payment terms"] },
	{ id: "dateFrom", label: "Date From", aliases: [] },
	{ id: "dateTo", label: "Date To", aliases: [] },
	{ id: "customerPoNo", label: "Customer PO No.", aliases: ["customer po", "po no"] },
	{ id: "remarks", label: "Remarks", aliases: [] },
	...ServiceInvoiceLineImportFields,
];

const HeaderFieldIds = ["transactionNo", "customerCode", "documentDate", "dueDate", "terms", "dateFrom", "dateTo", "customerPoNo", "remarks"] as const;
const DateFieldIds: ReadonlySet<ServiceInvoiceImportFieldId> = new Set(["documentDate", "dueDate", "dateFrom", "dateTo"]);

const normalize = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
const normalizeHeader = (value: string) => normalize(value).replace(/[^a-z0-9%]/g, "");
const fieldLabel = (id: ServiceInvoiceImportFieldId) => ServiceInvoiceUploadFields.find((field) => field.id === id)?.label ?? id;

export function suggestServiceInvoiceImportMapping(headers: string[], fields: ServiceInvoiceImportField[]): ServiceInvoiceImportMapping {
	const mapping: ServiceInvoiceImportMapping = {};
	const used = new Set<number>();
	const claim = (field: ServiceInvoiceImportField, names: string[]) => {
		if (mapping[field.id] !== undefined) return;
		const index = headers.findIndex((header, position) => !used.has(position) && names.some((name) => normalizeHeader(name) === normalizeHeader(header)));
		if (index < 0) return;
		mapping[field.id] = index;
		used.add(index);
	};
	// Exact labels first, so an alias never takes another field's own column.
	fields.forEach((field) => claim(field, [field.label]));
	fields.forEach((field) => claim(field, field.aliases));
	return mapping;
}

/** Pasted cells or CSV/TSV text to rows. */
export function parseServiceInvoiceImportText(text: string): string[][] {
	return parseSalesQuotationImportRows(text.replace(/^\uFEFF/, ""));
}

/** Rows to editable tab-separated text that parses back to the same rows. */
export function formatServiceInvoiceImportText(rows: string[][]) {
	return rows.map((row) => row.map((cell) => (/["\t\r\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell)).join("\t")).join("\n");
}

export async function readServiceInvoiceImportFile(file: File): Promise<string[][]> {
	const extension = file.name.split(".").pop()?.toLowerCase();
	if (extension === "csv" || extension === "tsv" || extension === "txt") return parseServiceInvoiceImportText(await file.text());
	if (extension !== "xlsx") throw new Error("Choose an XLSX, CSV, or TSV file.");

	const ExcelJS = (await import("exceljs")).default;
	const workbook = new ExcelJS.Workbook();
	await workbook.xlsx.load(await file.arrayBuffer());
	const worksheet = workbook.worksheets[0];
	if (!worksheet) throw new Error("The workbook has no worksheet.");
	const rows: string[][] = [];
	worksheet.eachRow({ includeEmpty: false }, (row) => {
		const cells = Array.from({ length: row.cellCount }, (_, index) => {
			const cell = row.getCell(index + 1);
			const value = cell.value !== null && typeof cell.value === "object" && "result" in cell.value ? cell.value.result : cell.value;
			// Excel dates carry no time zone; ExcelJS reads them as UTC.
			if (value instanceof Date) return value.toISOString().slice(0, 10);
			// A cell shown as 10% stores 0.1.
			if (typeof value === "number") return cell.numFmt?.includes("%") ? `${Number((value * 100).toFixed(6))}%` : String(value);
			return cell.text.trim();
		});
		if (cells.some(Boolean)) rows.push(cells);
	});
	return rows;
}

/** Accepts YYYY-MM-DD and MM/DD/YYYY. Returns null for anything else, including dates that do not exist. */
export function parseServiceInvoiceImportDate(value: string): string | null {
	const text = value.trim();
	const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
	const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
	const parts = iso ? [iso[1], iso[2], iso[3]] : us ? [us[3], us[1], us[2]] : null;
	if (!parts) return null;
	const [year, month, day] = parts.map(Number);
	const date = new Date(Date.UTC(year, month - 1, day));
	return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date.toISOString().slice(0, 10) : null;
}

function parseImportNumber(value: string) {
	const text = value.trim().replace(/^(?:₱|php)\s*/i, "").replace(/\s*%$/, "");
	return /^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(text) ? Number(text.replaceAll(",", "")) : Number.NaN;
}

function hasAtMostDecimals(value: number, decimals: number) {
	return Math.abs(value - Number(value.toFixed(decimals))) < 1e-9;
}

function parseImportBoolean(value: string, fallback: "True" | "False") {
	const text = normalize(value);
	if (!text) return fallback;
	if (["true", "yes", "y", "1"].includes(text)) return "True";
	return ["false", "no", "n", "0"].includes(text) ? "False" : null;
}

export type ServiceInvoiceLineImportLookups = {
	responsibilityCenters: AppAdvancedDropdownOption[];
	services: { serviceName: string }[];
};

export type ServiceInvoiceImportedLine = {
	/** Row number in the uploaded table, counting the header row. */
	row: number;
	cells: Partial<Record<ServiceInvoiceImportFieldId, string>>;
	errors: string[];
	line?: ServiceInvoiceLineEntry;
};

function readCells(source: string[], mapping: ServiceInvoiceImportMapping, fields: ServiceInvoiceImportField[]) {
	return Object.fromEntries(fields.map(({ id }) => [id, (source[mapping[id] ?? -1] ?? "").trim()])) as Partial<Record<ServiceInvoiceImportFieldId, string>>;
}

function createImportedLine(row: number, cells: ServiceInvoiceImportedLine["cells"], lookups: ServiceInvoiceLineImportLookups): ServiceInvoiceImportedLine {
	const errors: string[] = [];
	const get = (id: ServiceInvoiceImportFieldId) => cells[id] ?? "";

	const matches = lookups.services.filter((service) => normalize(service.serviceName) === normalize(get("service")));
	if (!get("service")) errors.push("Service is required.");
	else if (matches.length === 0) errors.push(`"${get("service")}" is not an active Sale of Service.`);
	else if (matches.length > 1) errors.push(`More than one service is named "${get("service")}".`);

	const amount = parseImportNumber(get("amount"));
	const quantity = parseImportNumber(get("quantity"));
	const discount = get("discountPercent") ? parseImportNumber(get("discountPercent")) : 0;
	if (!(amount > 0)) errors.push("Amount must be a number greater than zero.");
	else if (!hasAtMostDecimals(amount, 2)) errors.push("Amount can have up to 2 decimals.");
	if (!(quantity > 0)) errors.push("Qty must be a number greater than zero.");
	else if (!hasAtMostDecimals(quantity, 4)) errors.push("Qty can have up to 4 decimals.");
	if (!(discount >= 0 && discount <= 100)) errors.push("Discount Rate must be from 0 to 100.");
	else if (!hasAtMostDecimals(discount, 4)) errors.push("Discount Rate can have up to 4 decimals.");

	const vatable = parseImportBoolean(get("vatable"), "True");
	const vatInclusive = parseImportBoolean(get("vatInclusive"), "False");
	if (!vatable) errors.push("VATable must be True or False.");
	if (!vatInclusive) errors.push("VATInc must be True or False.");
	if (get("particulars").length > 500) errors.push("Particulars can have up to 500 characters.");

	const centerName = normalize(get("responsibilityCenter"));
	const centers = centerName
		? lookups.responsibilityCenters.filter((center) => normalize(String(center.value)) === centerName || normalize(center.name) === centerName)
		: [];
	if (centerName && centers.length !== 1) errors.push(`"${get("responsibilityCenter")}" is not an active Responsibility Center.`);

	if (errors.length) return { row, cells, errors };
	const line = recalculateServiceInvoiceEntry(
		createBlankServiceInvoiceLineEntry({
			description: matches[0].serviceName,
			particulars: get("particulars"),
			amount: amount.toFixed(2),
			quantity: String(quantity),
			discountPercent: discount ? String(discount) : "",
			vatable: vatable ?? "True",
			vatInclusive: vatable === "True" ? (vatInclusive ?? "False") : "False",
			responsibilityCenter: centers.length ? String(centers[0].value) : "",
		}),
	);
	return Number(line.grossAmount) > 0 ? { row, cells, errors, line } : { row, cells, errors: ["The line total must be greater than zero."] };
}

export function createServiceInvoiceImportedLines(
	rows: string[][],
	mapping: ServiceInvoiceImportMapping,
	lookups: ServiceInvoiceLineImportLookups,
	fields = ServiceInvoiceLineImportFields,
): ServiceInvoiceImportedLine[] {
	return rows.slice(1).map((source, index) => createImportedLine(index + 2, readCells(source, mapping, fields), lookups));
}

/** Why the table cannot be previewed yet, or an empty string. */
export function getServiceInvoiceImportTableError(rows: string[][], mapping: ServiceInvoiceImportMapping, fields: ServiceInvoiceImportField[]) {
	if (rows.length < 2) return "Add a header row and at least one data row.";
	if (rows.length - 1 > ServiceInvoiceImportMaximumRows) return `Upload up to ${ServiceInvoiceImportMaximumRows} rows at a time.`;
	const missing = fields.filter((field) => field.isRequired && mapping[field.id] === undefined);
	if (missing.length) return `Map these columns: ${missing.map((field) => field.label).join(", ")}.`;
	const used = Object.values(mapping).filter((index) => index !== undefined);
	return new Set(used).size === used.length ? "" : "Each column can be mapped only once.";
}

/** Adds imported lines after the existing ones; only blank lines are replaced. */
export function mergeServiceInvoiceImportedLines(current: ServiceInvoiceLineEntry[], imported: ServiceInvoiceLineEntry[]) {
	return [...current.filter(serviceInvoiceEntryHasData), ...imported];
}

export type ServiceInvoiceUploadLookups = ServiceInvoiceLineImportLookups & {
	createAccountContext: (party: PartyInformationRecord) => ServiceInvoiceAccountContext;
	cwtOptions: TaxDefaultAccountOption[];
	/** Transaction Number Setup is manual: every invoice needs its own SVI No. */
	isManualNumbering: boolean;
	parties: PartyInformationRecord[];
	terms: PaymentTerms[];
};

export type ServiceInvoiceUploadDraft = {
	/** Normalized Invoice Group; unique within the file. */
	key: string;
	customerName: string;
	errors: string[];
	group: string;
	lineCount: number;
	rows: number[];
	/** Set only when the draft has no errors. */
	values?: ServiceInvoiceFormValues;
	warnings: string[];
};

/** Groups uploaded rows by Invoice Group and builds one draft Service Invoice for each. */
export function createServiceInvoiceUploadDrafts(rows: string[][], mapping: ServiceInvoiceImportMapping, lookups: ServiceInvoiceUploadLookups): ServiceInvoiceUploadDraft[] {
	const groups = new Map<string, ServiceInvoiceImportedLine[]>();
	for (const line of createServiceInvoiceImportedLines(rows, mapping, lookups, ServiceInvoiceUploadFields)) {
		// Rows without a group stay separate, so each one reports its own error.
		const key = normalize(line.cells.group ?? "") || `\u0000row-${line.row}`;
		groups.set(key, [...(groups.get(key) ?? []), line]);
	}
	const drafts = [...groups].map(([key, lines]) => createUploadDraft(key, lines, lookups));

	if (lookups.isManualNumbering) {
		const numbers = drafts.map((draft) => normalize(draft.values?.transactionNo ?? ""));
		drafts.forEach((draft, index) => {
			if (!numbers[index] || numbers.filter((number) => number === numbers[index]).length === 1) return;
			draft.errors.push(`SVI No. ${draft.values?.transactionNo} is used by more than one Invoice Group.`);
		});
		drafts.forEach((draft) => { if (draft.errors.length) draft.values = undefined; });
	}
	return drafts;
}

function createUploadDraft(key: string, lines: ServiceInvoiceImportedLine[], lookups: ServiceInvoiceUploadLookups): ServiceInvoiceUploadDraft {
	const errors: string[] = [];
	const warnings: string[] = [];
	const header: Partial<Record<(typeof HeaderFieldIds)[number], string>> = {};

	if (!lines[0].cells.group) errors.push("Invoice Group is required.");
	for (const id of HeaderFieldIds) {
		// A blank header cell takes the value given on another row of the same group.
		const values = lines.flatMap(({ cells }) => {
			const value = cells[id] ?? "";
			return value ? [DateFieldIds.has(id) ? (parseServiceInvoiceImportDate(value) ?? value) : value] : [];
		});
		if (new Set(values.map(normalize)).size > 1) errors.push(`${fieldLabel(id)} must be the same on every row of the group.`);
		header[id] = values[0] ?? "";
		if (DateFieldIds.has(id) && header[id] && !parseServiceInvoiceImportDate(header[id])) {
			errors.push(`${fieldLabel(id)} "${header[id]}" is not a valid date. Use YYYY-MM-DD or MM/DD/YYYY.`);
		}
	}

	const party = lookups.parties.find((record) => normalize(record.partyCodeNo) === normalize(header.customerCode ?? ""));
	const customerName = party ? getPartyDisplayName(party) : (header.customerCode ?? "");
	if (!header.customerCode) errors.push("Customer Code is required.");
	else if (!party || party.status !== "Active" || !party.partyTypes.includes("Customer")) errors.push(`"${header.customerCode}" is not an active customer.`);

	if (!header.documentDate) errors.push("SVI Date is required.");
	if (header.dateFrom && header.dateTo && header.dateTo < header.dateFrom) errors.push("Date To cannot be earlier than Date From.");
	if ((header.customerPoNo ?? "").length > 120) errors.push("Customer PO No. can have up to 120 characters.");
	if ((header.remarks ?? "").length > 500) errors.push("Remarks can have up to 500 characters.");
	if (lookups.isManualNumbering && !header.transactionNo) errors.push("SVI No. is required because the numbering setup is manual.");
	if ((header.transactionNo ?? "").length > 80) errors.push("SVI No. can have up to 80 characters.");
	if (!lookups.isManualNumbering && header.transactionNo) warnings.push("SVI No. is ignored; numbering is automatic.");

	const term = header.terms ? lookups.terms.find((record) => record.status === "Active" && normalize(record.name) === normalize(header.terms ?? "")) : undefined;
	if (header.terms && !term) errors.push(`"${header.terms}" is not an active payment term.`);

	for (const line of lines) errors.push(...line.errors.map((error) => `Row ${line.row}: ${error}`));

	const draft = { key, customerName, errors, group: lines[0].cells.group ?? "", lineCount: lines.length, rows: lines.map((line) => line.row), warnings };
	if (!party) return draft;

	const ewt = resolveServiceInvoicePartyEwt(party, lookups.cwtOptions);
	if (ewt.isUnavailable) errors.push("The customer's withholding tax rate is unavailable. Check Default Sales CWT in the Party tax setup.");
	const accountContext = lookups.createAccountContext(party);
	// The API needs a receivable account code even for a draft.
	if (!accountContext.accountsReceivable) errors.push("The customer has no Default Receivable Account. Set it in Parties.");
	if (errors.length) return draft;

	const documentDate = header.documentDate ?? "";
	const withEwt = applyServiceInvoiceEwt(
		{
			...createServiceInvoiceFormValues(),
			...createBillingInvoicePartyDetails(party),
			code: party.partyCodeNo,
			name: customerName,
			customerPoNo: header.customerPoNo ?? "",
			dateFrom: header.dateFrom ?? "",
			dateTo: header.dateTo ?? "",
			documentDate,
			// Terms win over a typed due date, as in the form and on the server.
			dueDate: term ? calculateSalesInvoiceDueDate({ documentDate, terms: term.name }, lookups.terms) : header.dueDate || documentDate,
			lineEntries: lines.flatMap(({ line }) => (line ? [line] : [])),
			remarks: header.remarks ?? "",
			terms: term?.name ?? "",
			transactionNo: lookups.isManualNumbering ? (header.transactionNo ?? "") : "",
		},
		ewt.rate,
	);
	const totals = calculateServiceInvoiceTotals(withEwt.lineEntries);
	const accountingEntries = createServiceInvoiceAccountingEntries(withEwt, accountContext);
	const missingAccounts = accountingEntries.filter((entry) => !entry.accountCode.trim()).map((entry) => entry.accountTitle || "Revenue");
	if (missingAccounts.length) warnings.push(`No account set up for ${[...new Set(missingAccounts)].join(", ")}. Complete it before submitting the draft.`);

	return {
		...draft,
		values: {
			...withEwt,
			accountingEntries,
			defaultAccount: accountContext.accountsReceivable?.accountTitle ?? withEwt.defaultAccount,
			discountAmount: totals.discountAmount.toFixed(2),
			grossAmount: totals.grossAmount.toFixed(2),
			netAmount: totals.netAmount.toFixed(2),
			vatAmount: totals.vatAmount.toFixed(2),
			wvatAmount: totals.wvatAmount.toFixed(2),
		},
	};
}

export type ServiceInvoiceUploadResult = { status: "saving" | "saved" | "failed" | "unknown"; message?: string; transactionNo?: string };

/**
 * Saves drafts one at a time and reports each result. A rejected draft does not stop the rest. When the
 * outcome is unknown (no reply, server error) the run stops: the invoice may exist, so it must not be resent blindly.
 */
export async function saveServiceInvoiceUploadDrafts(
	drafts: ServiceInvoiceUploadDraft[],
	results: Record<string, ServiceInvoiceUploadResult>,
	{ describeError, isUnknownOutcome, onResult, save }: {
		describeError: (error: unknown) => string;
		isUnknownOutcome: (error: unknown) => boolean;
		onResult: (key: string, result: ServiceInvoiceUploadResult) => void;
		save: (values: ServiceInvoiceFormValues) => Promise<{ transactionNo: string }>;
	},
) {
	for (const draft of drafts) {
		const previous = results[draft.key]?.status;
		if (!draft.values || previous === "saved" || previous === "unknown") continue;
		onResult(draft.key, { status: "saving" });
		try {
			const saved = await save(draft.values);
			onResult(draft.key, { status: "saved", transactionNo: saved.transactionNo });
		} catch (error) {
			const isUnknown = isUnknownOutcome(error);
			onResult(draft.key, { status: isUnknown ? "unknown" : "failed", message: describeError(error) });
			if (isUnknown) return;
		}
	}
}

/** Sample rows of the upload template: the first two rows are one invoice. */
export function createServiceInvoiceUploadTemplateRows(isManualNumbering: boolean): string[][] {
	const fields = ServiceInvoiceUploadFields.filter((field) => isManualNumbering || field.id !== "transactionNo");
	const samples: Partial<Record<ServiceInvoiceImportFieldId, string>>[] = [
		{ group: "1", transactionNo: "SVI000001", customerCode: "CUSTOMER-CODE", documentDate: "2026-01-31", dueDate: "2026-02-28", dateFrom: "2026-01-01", dateTo: "2026-01-31", remarks: "Sample only. Replace these rows.", service: "Service name", particulars: "First line", amount: "11200.00", quantity: "1", vatable: "True", vatInclusive: "True" },
		{ group: "1", service: "Service name", particulars: "Second line of the same invoice", amount: "1000.00", quantity: "2", discountPercent: "10", vatable: "True", vatInclusive: "False" },
	];
	return [fields.map((field) => field.label), ...samples.map((sample) => fields.map((field) => sample[field.id] ?? ""))];
}
