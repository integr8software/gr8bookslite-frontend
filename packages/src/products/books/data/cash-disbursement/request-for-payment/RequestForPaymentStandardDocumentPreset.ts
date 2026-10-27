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
export const RequestForPaymentStandardDocumentPreset: CustomizeReportLayout = (() => {
	const width = CustomizeReportDefaultPageSetup.width;
	return {
		pageSetup: { ...CustomizeReportDefaultPageSetup },
		fields: [
			...cashDisbursementHeader("Request for Payment", width),
			cashDisbursementLabel("rfp-number-label", "RFP No.", 515, 145, 240, true),
			cashDisbursementLabel("rfp-date-label", "Request Date", 515, 174, 240),
			cashDisbursementLabel("rfp-needed-label", "Date Needed", 515, 202, 240),
			cashDisbursementLabel("rfp-status-label", "Status", 515, 230, 240),
			cashDisbursementLabel("rfp-payee-label", "Payee", 36, 151, 440, true),
			cashDisbursementLabel("rfp-address-label", "Address", 36, 184, 440),
			cashDisbursementLabel("rfp-tin-label", "TIN", 36, 210, 440),
			cashDisbursementLabel("rfp-method-label", "Payment Method", 36, 236, 440),
			cashDisbursementLabel("rfp-project-label", "Project", 36, 262, 440),
			cashDisbursementLabel("rfp-remarks-label", "Remarks", 36, 292, 440),
			cashDisbursementField("documentNo", "RFP No.", "documentNo", 515, 166, 240, 13, true),
			cashDisbursementField("documentDate", "Request Date", "documentDate", 515, 192, 240),
			cashDisbursementField("dateNeeded", "Date Needed", "dateNeeded", 515, 218, 240),
			cashDisbursementField("status", "Status", "status", 515, 244, 240),
			cashDisbursementField("partyName", "Payee", "partyName", 36, 174, 440, 12, true),
			cashDisbursementField("partyAddress", "Address", "partyAddress", 36, 200, 440),
			cashDisbursementField("partyTin", "TIN", "partyTin", 36, 226, 440),
			cashDisbursementField("paymentType", "Payment Method", "paymentType", 36, 252, 440),
			cashDisbursementField("projectName", "Project", "projectName", 36, 278, 440),
			cashDisbursementField("remarks", "Remarks", "remarks", 36, 305, 720),
			cashDisbursementField("amountInWords", "Amount in Words", "amountInWords", 36, 730, 480),
			cashDisbursementField("totalAmount", "Total Requested", "totalAmount", 540, 730, 215, 15, true),
			cashDisbursementField("preparedBy", "Requested By", "preparedBy", 36, 830, 210),
			cashDisbursementField("verifiedBy", "Checked By", "verifiedBy", 292, 830, 210),
			cashDisbursementField("approvedBy", "Approved By", "approvedBy", 548, 830, 210),
		],
		lines: [],
		tableSetup: cashDisbursementTable(width, 365, [
			{ key: "date", label: "Date", width: 85, visible: true, align: "left" },
			{ key: "refType", label: "Reference Type", width: 105, visible: true, align: "left" },
			{ key: "refNumber", label: "Reference No.", width: 110, visible: true, align: "left" },
			{ key: "particulars", label: "Particulars", width: 240, visible: true, align: "left" },
			{ key: "costCenter", label: "Cost Center", width: 110, visible: true, align: "left" },
			{ key: "amount", label: "Amount", width: 110, visible: true, align: "right" },
		]),
		marginSetup: { visible: true, top: 28, right: 28, bottom: 28, left: 28 },
	};
})();
