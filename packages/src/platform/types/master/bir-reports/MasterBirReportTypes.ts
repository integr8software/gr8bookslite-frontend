export type MasterBirReportPeriod = "monthly" | "quarterly" | "annual";
export type MasterBirReportView = "summary" | "detailed";
export type MasterBirReportSort = "chronological" | "amount-desc" | "amount-asc";

export type MasterBirReportDefinition = {
	code: string;
	description: string;
	group: string;
	name: string;
	periods: MasterBirReportPeriod[];
};

export type MasterBirReportRow = {
	date: string;
	company: string;
	branch: string;
	reference: string;
	party: string;
	transactionType: "Sales" | "Purchase" | "Withholding";
	taxBase: number;
	taxAmount: number;
	status: "Ready" | "For review";
};

export type MasterBirReportFilters = {
	branch: string;
	dateFrom: string;
	dateTo: string;
	period: MasterBirReportPeriod;
	reportCode: string;
	search: string;
	view: MasterBirReportView;
	year: number;
};
