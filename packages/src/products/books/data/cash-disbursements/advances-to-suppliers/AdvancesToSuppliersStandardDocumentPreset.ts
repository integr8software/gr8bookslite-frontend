import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
  CustomizeReportPageSetup,
  CustomizeReportTableSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { DefaultTableColumns } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
const CustomizeReportDefaultPageSetup: CustomizeReportPageSetup = {
  format: "Letter", orientation: "portrait", width: 816, height: 1056,
  applyTo: "whole-document", firstPageSource: "Default tray", footerHeight: 96,
  headerHeight: 104, otherPagesSource: "Default tray", showSectionGuides: true,
};
function cashDisbursementField(
	id: string, label: string, binding: string, x: number, y: number, width: number,
	fontSize = 11, bold = false,
): CustomizeReportField {
	return { id, label, binding, type: "text", x, y, width, height: 22, fontSize, align: "left", bold, visible: true };
}

function cashDisbursementLabel(id: string, label: string, x: number, y: number, width: number, bold = false): CustomizeReportField {
	return { ...cashDisbursementField(id, label, "", x, y, width, 10, bold), value: label };
}

function cashDisbursementHeader(title: string, width: number): CustomizeReportField[] {
	return [
		cashDisbursementField("companyName", "Company Name", "companyName", 190, 24, width - 380, 17, true),
		cashDisbursementField("companyAddress", "Company Address", "companyAddress", 190, 49, width - 380, 9),
		cashDisbursementField("vatRegTin", "VAT REG TIN", "vatRegTin", 190, 68, width - 380, 9),
		cashDisbursementField("telephoneNo", "Telephone No", "telephoneNo", 190, 87, width - 380, 9),
		{ ...cashDisbursementField("reportTitle", title, "reportTitle", 32, 124, width - 64, 22, true), height: 34 },
	];
}

function cashDisbursementTable(
	width: number, y: number, columns: CustomizeReportTableSetup["columns"],
): CustomizeReportTableSetup {
	const configuredColumns = DefaultTableColumns.map((defaultColumn) =>
		columns.find((column) => column.key === defaultColumn.key) ?? { ...defaultColumn, visible: false },
	);
	const customColumns = columns.filter((column) => !DefaultTableColumns.some((defaultColumn) => defaultColumn.key === column.key));
	return {
		x: 32, y, width: width - 64, fontSize: 9, previewRows: 5, rowHeight: 30,
		showBorders: true, showHeader: true,
		borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
		columns: [...configuredColumns, ...customColumns],
	};
}
export const AdvancesToSuppliersStandardDocumentPreset: CustomizeReportLayout = (() => {
	const width = CustomizeReportDefaultPageSetup.width;
	return {
		pageSetup: { ...CustomizeReportDefaultPageSetup },
		fields: [
			...cashDisbursementHeader("Advances to Suppliers", width),
			cashDisbursementLabel("ats-number-label", "Advance No.", 515, 145, 240, true),
			cashDisbursementLabel("ats-date-label", "Advance Date", 515, 174, 240),
			cashDisbursementLabel("ats-status-label", "Status", 515, 202, 240),
			cashDisbursementLabel("ats-supplier-label", "Supplier", 36, 151, 440, true),
			cashDisbursementLabel("ats-code-label", "Supplier Code", 36, 184, 440),
			cashDisbursementLabel("ats-project-label", "Project", 36, 210, 440),
			cashDisbursementLabel("ats-center-label", "Cost Center", 36, 236, 440),
			cashDisbursementLabel("ats-details-heading", "Advance Details", 36, 290, 440, true),
			cashDisbursementLabel("ats-po-label", "Purchase Order Reference", 36, 302, 330),
			cashDisbursementLabel("ats-po-amount-label", "Purchase Order Amount", 36, 328, 330),
			cashDisbursementLabel("ats-type-label", "Advance Type", 36, 354, 330),
			cashDisbursementLabel("ats-percent-label", "Advance Percentage", 36, 380, 330),
			cashDisbursementLabel("ats-account-label", "Advance Account", 36, 406, 330),
			cashDisbursementLabel("ats-remarks-label", "Remarks", 36, 432, 330),
			cashDisbursementField("documentNo", "Advance No.", "documentNo", 515, 166, 240, 13, true),
			cashDisbursementField("documentDate", "Advance Date", "documentDate", 515, 192, 240),
			cashDisbursementField("status", "Status", "status", 515, 218, 240),
			cashDisbursementField("partyName", "Supplier", "partyName", 36, 174, 440, 12, true),
			cashDisbursementField("partyCode", "Supplier Code", "partyCode", 36, 200, 440),
			cashDisbursementField("projectName", "Project", "projectName", 36, 226, 440),
			cashDisbursementField("costCenter", "Cost Center", "costCenter", 36, 252, 440),
			cashDisbursementField("poReference", "Purchase Order Reference", "poReference", 278, 317, 480),
			cashDisbursementField("totalPoAmount", "Purchase Order Amount", "totalPoAmount", 278, 343, 480),
			cashDisbursementField("advancePaymentType", "Advance Type", "advancePaymentType", 278, 369, 480),
			cashDisbursementField("advancePaymentPercentage", "Advance Percentage", "advancePaymentPercentage", 278, 395, 480),
			cashDisbursementField("accountTitle", "Advance Account", "accountTitle", 278, 421, 480),
			cashDisbursementField("remarks", "Remarks", "remarks", 278, 447, 480),
			cashDisbursementField("amountInWords", "Amount in Words", "amountInWords", 36, 565, 480),
			cashDisbursementField("totalAmount", "Advance Payment Amount", "totalAmount", 540, 565, 215, 15, true),
			cashDisbursementField("preparedBy", "Prepared By", "preparedBy", 36, 695, 210),
			cashDisbursementField("verifiedBy", "Checked By", "verifiedBy", 292, 695, 210),
			cashDisbursementField("approvedBy", "Approved By", "approvedBy", 548, 695, 210),
		],
		lines: [
			{ id: "advance-separator", label: "Advance details separator", x: 36, y: 490, length: width - 72, thickness: 1, orientation: "horizontal", color: "#3186ac", visible: true },
		],
		tableSetup: { ...cashDisbursementTable(width, 900, []), previewRows: 0, rowHeight: 0, showBorders: false, showHeader: false },
		marginSetup: { visible: true, top: 28, right: 28, bottom: 28, left: 28 },
	};
})();
