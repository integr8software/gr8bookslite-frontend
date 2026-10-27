import type { MasterBirReportDefinition } from "@gr8books/frontend/platform/types/master/bir-reports/MasterBirReportTypes";

export const MasterBirReportsHref = "/master/bir-reports";

export const MasterBirReportDefinitions: MasterBirReportDefinition[] = [
	{ code: "SLS", name: "Summary List of Sales", group: "Sales & purchases", description: "Sales invoices and output VAT by filing period.", periods: ["monthly", "quarterly"] },
	{ code: "SLP", name: "Summary List of Purchases", group: "Sales & purchases", description: "Supplier purchases and input VAT by filing period.", periods: ["monthly", "quarterly"] },
	{ code: "SAWT", name: "Summary Alphalist of Withholding Tax", group: "Withholding tax", description: "Creditable withholding tax certificates and totals.", periods: ["monthly", "quarterly", "annual"] },
	{ code: "QAP", name: "Quarterly Alphalist of Payees", group: "Withholding tax", description: "Quarterly payee and tax withheld schedule.", periods: ["quarterly"] },
	{ code: "MAP", name: "Monthly Alphalist of Payees", group: "Withholding tax", description: "Monthly payee and tax withheld schedule.", periods: ["monthly"] },
	{ code: "AAP", name: "Annual Alphalist of Payees", group: "Withholding tax", description: "Annual payee and tax withheld schedule.", periods: ["annual"] },
];

export const MasterBirReportPeriodLabels = {
	monthly: "Monthly",
	quarterly: "Quarterly",
	annual: "Annual",
} as const;

export const MasterBirReportBranches = ["All branches", "Main", "Makati", "Cebu"];
