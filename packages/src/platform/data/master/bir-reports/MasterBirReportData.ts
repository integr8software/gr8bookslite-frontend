import type { MasterBirReportRow } from "@gr8books/frontend/platform/types/master/bir-reports/MasterBirReportTypes";

// Deliberately synthetic records for the front-end prototype.
export const MasterBirReportRows: MasterBirReportRow[] = [
	{ date: "2026-01-08", company: "Gr8Books Demo Inc.", branch: "Main", reference: "SI-260108-001", party: "Northstar Office Supply", transactionType: "Sales", taxBase: 184500, taxAmount: 22140, status: "Ready" },
	{ date: "2026-01-12", company: "Gr8Books Demo Inc.", branch: "Makati", reference: "PI-260112-014", party: "Metro Paper Trading", transactionType: "Purchase", taxBase: 78600, taxAmount: 9432, status: "Ready" },
	{ date: "2026-02-03", company: "Gr8Books Demo Inc.", branch: "Main", reference: "SI-260203-006", party: "Blue Harbor Foods", transactionType: "Sales", taxBase: 237000, taxAmount: 28440, status: "Ready" },
	{ date: "2026-02-18", company: "Gr8Books Demo Inc.", branch: "Cebu", reference: "WT-260218-003", party: "Cedarline Consulting", transactionType: "Withholding", taxBase: 92000, taxAmount: 1840, status: "For review" },
	{ date: "2026-03-07", company: "Gr8Books Demo Inc.", branch: "Main", reference: "SI-260307-011", party: "Summit Retail Group", transactionType: "Sales", taxBase: 318750, taxAmount: 38250, status: "Ready" },
	{ date: "2026-03-21", company: "Gr8Books Demo Inc.", branch: "Makati", reference: "PI-260321-008", party: "Primepack Industries", transactionType: "Purchase", taxBase: 116200, taxAmount: 13944, status: "Ready" },
	{ date: "2026-04-04", company: "Gr8Books Demo Inc.", branch: "Cebu", reference: "SI-260404-002", party: "Islandwide Hardware", transactionType: "Sales", taxBase: 199800, taxAmount: 23976, status: "For review" },
	{ date: "2026-04-15", company: "Gr8Books Demo Inc.", branch: "Main", reference: "WT-260415-005", party: "Cedarline Consulting", transactionType: "Withholding", taxBase: 128000, taxAmount: 2560, status: "Ready" },
	{ date: "2026-05-09", company: "Gr8Books Demo Inc.", branch: "Makati", reference: "SI-260509-013", party: "Northstar Office Supply", transactionType: "Sales", taxBase: 276400, taxAmount: 33168, status: "Ready" },
	{ date: "2026-05-27", company: "Gr8Books Demo Inc.", branch: "Main", reference: "PI-260527-021", party: "Metro Paper Trading", transactionType: "Purchase", taxBase: 143500, taxAmount: 17220, status: "Ready" },
	{ date: "2026-06-11", company: "Gr8Books Demo Inc.", branch: "Main", reference: "SI-260611-017", party: "Blue Harbor Foods", transactionType: "Sales", taxBase: 349200, taxAmount: 41904, status: "Ready" },
	{ date: "2026-06-26", company: "Gr8Books Demo Inc.", branch: "Cebu", reference: "WT-260626-009", party: "Cedarline Consulting", transactionType: "Withholding", taxBase: 154000, taxAmount: 3080, status: "Ready" },
	{ date: "2026-07-06", company: "Gr8Books Demo Inc.", branch: "Makati", reference: "SI-260706-022", party: "Summit Retail Group", transactionType: "Sales", taxBase: 287600, taxAmount: 34512, status: "Ready" },
	{ date: "2026-07-19", company: "Gr8Books Demo Inc.", branch: "Main", reference: "PI-260719-015", party: "Primepack Industries", transactionType: "Purchase", taxBase: 109400, taxAmount: 13128, status: "For review" },
	{ date: "2026-08-02", company: "Gr8Books Demo Inc.", branch: "Cebu", reference: "SI-260802-026", party: "Islandwide Hardware", transactionType: "Sales", taxBase: 412500, taxAmount: 49500, status: "Ready" },
	{ date: "2026-08-24", company: "Gr8Books Demo Inc.", branch: "Main", reference: "WT-260824-012", party: "Cedarline Consulting", transactionType: "Withholding", taxBase: 172000, taxAmount: 3440, status: "Ready" },
	{ date: "2026-09-03", company: "Gr8Books Demo Inc.", branch: "Main", reference: "SI-260903-030", party: "Northstar Office Supply", transactionType: "Sales", taxBase: 376000, taxAmount: 45120, status: "Ready" },
	{ date: "2026-09-16", company: "Gr8Books Demo Inc.", branch: "Makati", reference: "PI-260916-018", party: "Metro Paper Trading", transactionType: "Purchase", taxBase: 168700, taxAmount: 20244, status: "For review" },
	{ date: "2026-10-07", company: "Gr8Books Demo Inc.", branch: "Main", reference: "SI-261007-034", party: "Blue Harbor Foods", transactionType: "Sales", taxBase: 398400, taxAmount: 47808, status: "Ready" },
	{ date: "2026-11-12", company: "Gr8Books Demo Inc.", branch: "Cebu", reference: "SI-261112-039", party: "Summit Retail Group", transactionType: "Sales", taxBase: 427500, taxAmount: 51300, status: "Ready" },
	{ date: "2026-12-05", company: "Gr8Books Demo Inc.", branch: "Main", reference: "SI-261205-044", party: "Islandwide Hardware", transactionType: "Sales", taxBase: 468800, taxAmount: 56256, status: "Ready" },
];

export function getMasterBirPeriodDates(year: number, period: "monthly" | "quarterly" | "annual", month: number, quarter: number) {
	const startMonth = period === "annual" ? 0 : period === "quarterly" ? (quarter - 1) * 3 : month - 1;
	const endMonth = period === "annual" ? 11 : period === "quarterly" ? startMonth + 2 : startMonth;
	return {
		dateFrom: `${year}-${String(startMonth + 1).padStart(2, "0")}-01`,
		dateTo: `${year}-${String(endMonth + 1).padStart(2, "0")}-${new Date(year, endMonth + 1, 0).getDate()}`,
	};
}
