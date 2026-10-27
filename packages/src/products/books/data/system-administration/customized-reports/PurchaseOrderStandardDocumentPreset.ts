import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#153b63";
const ink = "#142238";
const muted = "#526174";
const accent = "#1683c5";
const pale = "#eef4fb";
const border = "#cbd5e1";
const endOffset = 700;

function field(
  id: string,
  label: string,
  x: number,
  y: number,
  width: number,
  height: number,
  options: Partial<CustomizeReportField> = {},
): CustomizeReportField {
  return {
    id,
    label,
    binding: "",
    type: "text",
    x,
    y: options.atEndOfReport ? y + endOffset : y,
    width,
    height,
    fontSize: 10,
    align: "left",
    bold: false,
    color: ink,
    visible: true,
    ...options,
    ...(options.atEndOfReport ? { y: y + endOffset } : {}),
  };
}

function line(
  id: string,
  x: number,
  y: number,
  length: number,
  color = border,
  vertical = false,
  atEndOfReport = false,
): CustomizeReportLine {
  return {
    id,
    label: id,
    x,
    y: atEndOfReport ? y + endOffset : y,
    length,
    thickness: 1,
    orientation: vertical ? "vertical" : "horizontal",
    color,
    visible: true,
    atEndOfReport,
  };
}

const fields: CustomizeReportField[] = [
  // Company identity and document heading
  field("po-standard-logo", "Company Logo", 36, 25, 186, 76, { type: "image", binding: "logoImageUrl" }),
  field("po-standard-company", "Company Name", 246, 24, 362, 26, { binding: "companyName", fontSize: 17, bold: true }),
  field("po-standard-address", "Company Address", 246, 51, 362, 30, { binding: "companyAddress", fontSize: 9, verticalAlign: "top" }),
  field("po-standard-tin", "Company TIN", 246, 83, 362, 15, { binding: "companyTin", fontSize: 9 }),
  field("po-standard-contact", "Company Contact", 246, 99, 362, 20, { binding: "companyContactLine", fontSize: 9, verticalAlign: "top" }),
  field("po-standard-branch-label", "Branch Label", 642, 30, 138, 18, { value: "BRANCH", fontSize: 9, bold: true, color: muted }),
  field("po-standard-branch", "Branch", 642, 50, 138, 48, { binding: "branchName", fontSize: 12, bold: true, verticalAlign: "top" }),
  field("po-standard-title", "Document Title", 36, 137, 470, 45, { binding: "reportTitle", fontSize: 31, bold: true, color: navy }),
  field("po-standard-subtitle", "Document Subtitle", 36, 188, 470, 26, { binding: "documentSubtitle", fontSize: 11 }),

  // Compact document information card
  field("po-standard-card-background", "Document Information Background", 522, 139, 258, 119, { value: "", backgroundColor: pale }),
  field("po-standard-number-label", "Document Number Label", 538, 153, 86, 23, { value: "PO No.", bold: true }),
  field("po-standard-number", "PO Number", 628, 148, 138, 29, { binding: "documentNo", fontSize: 17, bold: true, color: navy }),
  field("po-standard-date-label", "Date Label", 538, 189, 86, 22, { value: "Date", bold: true }),
  field("po-standard-date", "PO Date", 628, 188, 138, 24, { binding: "documentDate" }),
  field("po-standard-status-label", "Status Label", 538, 225, 86, 22, { value: "Status", bold: true }),
  field("po-standard-status", "Status", 628, 220, 138, 28, { binding: "status", backgroundColor: "#d9eafc", align: "center", bold: true, color: navy }),

  // Module-specific metadata. The values are supplied by the PO record.
  field("po-standard-supplier-label", "Supplier Label", 36, 277, 145, 21, { value: "SUPPLIER", bold: true }),
  field("po-standard-supplier", "Supplier", 199, 277, 209, 23, { binding: "partyName" }),
  field("po-standard-address-label", "Address Label", 36, 306, 145, 21, { value: "ADDRESS", bold: true }),
  field("po-standard-supplier-address", "Supplier Address", 199, 306, 209, 42, { binding: "address", verticalAlign: "top" }),
  field("po-standard-person-label", "Contact Person Label", 36, 354, 145, 21, { value: "CONTACT PERSON", bold: true }),
  field("po-standard-person", "Contact Person", 199, 354, 209, 21, { binding: "contactPerson" }),
  field("po-standard-phone-label", "Contact Number Label", 36, 382, 145, 21, { value: "CONTACT NO.", bold: true }),
  field("po-standard-phone", "Contact Number", 199, 382, 209, 21, { binding: "contactNo" }),
  field("po-standard-email-label", "Email Label", 36, 410, 145, 21, { value: "EMAIL", bold: true }),
  field("po-standard-email", "Email", 199, 410, 209, 21, { binding: "emailAddress" }),

  field("po-standard-type-label", "Purchase Type Label", 424, 277, 130, 21, { value: "PURCHASE TYPE", bold: true }),
  field("po-standard-type", "Purchase Type", 572, 277, 208, 21, { binding: "purchaseType" }),
  field("po-standard-terms-label", "Payment Terms Label", 424, 305, 130, 21, { value: "PAYMENT TERMS", bold: true }),
  field("po-standard-terms", "Payment Terms", 572, 305, 208, 21, { binding: "termsOfPayment" }),
  field("po-standard-delivery-label", "Delivery Date Label", 424, 333, 130, 21, { value: "DELIVERY DATE", bold: true }),
  field("po-standard-delivery", "Delivery Date", 572, 333, 208, 21, { binding: "deliveryDate" }),
  field("po-standard-project-label", "Project Label", 424, 361, 130, 21, { value: "PROJECT", bold: true }),
  field("po-standard-project", "Project", 572, 361, 208, 21, { binding: "projectName" }),
  field("po-standard-reference-label", "PR Reference Label", 424, 389, 130, 21, { value: "PR REFERENCE", bold: true }),
  field("po-standard-reference", "PR Reference", 572, 389, 208, 21, { binding: "reference" }),
  field("po-standard-currency-label", "Currency Label", 424, 417, 130, 21, { value: "CURRENCY", bold: true }),
  field("po-standard-currency", "Currency", 572, 417, 208, 21, { binding: "currency" }),

  // This section flows after the final item row, including on multi-page documents.
  field("po-standard-words-label", "Amount in Words Label", 45, 2, 425, 19, { value: "Amount in Words:", bold: true, atEndOfReport: true }),
  field("po-standard-words", "Amount in Words", 45, 23, 425, 34, { binding: "amountInWords", verticalAlign: "top", atEndOfReport: true }),
  field("po-standard-end-marker", "End of Details", 45, 59, 430, 24, { value: "*** Nothing Follows ***", atEndOfReport: true }),
  field("po-standard-gross-label", "Gross Amount Label", 510, 2, 141, 20, { value: "Gross Amount", atEndOfReport: true }),
  field("po-standard-gross", "Gross Amount", 653, 2, 124, 20, { binding: "totalGrossWithCurrency", align: "right", atEndOfReport: true }),
  field("po-standard-discount-label", "Discount Label", 510, 24, 141, 20, { value: "Less: Discount", atEndOfReport: true }),
  field("po-standard-discount", "Discount", 653, 24, 124, 20, { binding: "discountWithCurrency", align: "right", atEndOfReport: true }),
  field("po-standard-vat-label", "VAT Label", 510, 46, 141, 20, { value: "VAT Amount", atEndOfReport: true }),
  field("po-standard-vat", "VAT", 653, 46, 124, 20, { binding: "vatWithCurrency", align: "right", atEndOfReport: true }),
  field("po-standard-total-background", "Total Background", 36, 86, 744, 38, { value: "", backgroundColor: pale, atEndOfReport: true }),
  field("po-standard-total-label", "Total Label", 505, 92, 137, 25, { value: "TOTAL", bold: true, fontSize: 13, atEndOfReport: true }),
  field("po-standard-total", "Total Amount", 648, 90, 129, 29, { binding: "totalAmountWithCurrency", bold: true, fontSize: 15, align: "right", color: navy, atEndOfReport: true }),

  field("po-standard-notes-label", "Remarks Label", 36, 135, 744, 21, { value: "Remarks / Purpose", bold: true, atEndOfReport: true }),
  field("po-standard-notes-background", "Remarks Background", 36, 158, 744, 42, { value: "", backgroundColor: "#f5f8fc", atEndOfReport: true }),
  field("po-standard-notes", "Remarks", 48, 165, 720, 28, { binding: "remarks", verticalAlign: "top", atEndOfReport: true }),

  field("po-standard-prepared-label", "Prepared Label", 48, 212, 164, 20, { value: "Prepared by:", bold: true, atEndOfReport: true }),
  field("po-standard-reviewed-label", "Reviewed Label", 234, 212, 164, 20, { value: "Reviewed by:", bold: true, atEndOfReport: true }),
  field("po-standard-approved-label", "Approved Label", 420, 212, 164, 20, { value: "Approved by:", bold: true, atEndOfReport: true }),
  field("po-standard-reference-heading", "Reference Label", 610, 212, 160, 20, { value: "Reference No.:", bold: true, atEndOfReport: true }),
  field("po-standard-prepared", "Prepared By", 48, 263, 164, 20, { binding: "preparedBy", bold: true, atEndOfReport: true }),
  field("po-standard-reviewed", "Reviewed By", 234, 263, 164, 20, { binding: "reviewedBy", bold: true, atEndOfReport: true }),
  field("po-standard-approved", "Approved By", 420, 263, 164, 20, { binding: "approvedBy", bold: true, atEndOfReport: true }),
  field("po-standard-reference-number", "Reference Number", 610, 231, 160, 23, { binding: "documentNo", fontSize: 14, bold: true, align: "center", color: navy, atEndOfReport: true }),
  field("po-standard-reference-code", "Reference Code", 617, 256, 146, 42, { type: "image", binding: "referenceCodeImage", codeFormat: "barcode", atEndOfReport: true }),

  field("po-standard-footer-company", "Footer Company", 36, 317, 500, 22, { binding: "companyName", bold: true, atEndOfReport: true }),
  field("po-standard-footer-website", "Footer Website", 590, 317, 190, 22, { binding: "companyWebsite", align: "right", atEndOfReport: true }),
];

const lines: CustomizeReportLine[] = [
  line("po-standard-brand-divider", 625, 26, 75, border, true),
  line("po-standard-heading-rule", 36, 218, 468, accent),
  line("po-standard-card-top", 522, 139, 258),
  line("po-standard-card-bottom", 522, 258, 258),
  line("po-standard-notes-top", 36, 158, 744, border, false, true),
  line("po-standard-notes-bottom", 36, 200, 744, border, false, true),
  line("po-standard-notes-left", 36, 158, 42, border, true, true),
  line("po-standard-notes-right", 780, 158, 42, border, true, true),
  line("po-standard-signatures-top", 36, 207, 744, border, false, true),
  line("po-standard-signatures-bottom", 36, 300, 744, border, false, true),
  line("po-standard-signatures-left", 36, 207, 93, border, true, true),
  line("po-standard-signatures-first", 222, 207, 93, border, true, true),
  line("po-standard-signatures-second", 408, 207, 93, border, true, true),
  line("po-standard-signatures-third", 594, 207, 93, border, true, true),
  line("po-standard-signatures-right", 780, 207, 93, border, true, true),
  line("po-standard-prepared-signature", 48, 260, 162, ink, false, true),
  line("po-standard-reviewed-signature", 234, 260, 162, ink, false, true),
  line("po-standard-approved-signature", 420, 260, 162, ink, false, true),
  line("po-standard-footer-rule", 36, 307, 744, border, false, true),
];

export const PurchaseOrderStandardDocumentPreset: CustomizeReportLayout = {
  fields,
  lines,
  pageSetup: {
    format: "Letter",
    orientation: "portrait",
    width: 816,
    height: 1056,
    headerHeight: 104,
    footerHeight: 36,
    showSectionGuides: false,
  },
  tableSetup: {
    x: 36,
    y: 450,
    width: 744,
    fontSize: 9,
    headerAlign: "center",
    headerBottomBorder: true,
    cellPadding: 5,
    verticalAlign: "top",
    color: ink,
    headerBackgroundColor: navy,
    headerColor: "#ffffff",
    borderColor: border,
    previewRows: 5,
    rowHeight: 32,
    showBorders: true,
    showHeader: true,
    borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
    columns: [
      { key: "lineNo", label: "No.", width: 28, visible: true, align: "center" },
      { key: "itemCode", label: "Item Code", width: 76, visible: true, align: "left" },
      { key: "description", label: "Description", width: 207, visible: true, align: "left" },
      { key: "uom", label: "UOM", width: 44, visible: true, align: "center" },
      { key: "qty", label: "Qty", width: 42, visible: true, align: "right" },
      { key: "unitCost", label: "Unit Price", width: 80, visible: true, align: "right" },
      { key: "discountRate", label: "Discount %", width: 72, visible: true, align: "right" },
      { key: "vatAmount", label: "VAT", width: 75, visible: true, align: "right" },
      { key: "netAmount", label: "Amount", width: 120, visible: true, align: "right" },
      { key: "barcode", label: "Item Barcode", width: 90, visible: false, align: "left" },
    ],
  },
  marginSetup: { visible: true, top: 20, right: 30, bottom: 22, left: 30 },
};
