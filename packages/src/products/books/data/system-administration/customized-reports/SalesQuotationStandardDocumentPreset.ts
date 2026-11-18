import type { CustomizeReportField, CustomizeReportLayout, CustomizeReportLine } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#102653";
const ink = "#17243b";
const pale = "#e3f1fc";
const border = "#c7d7e7";
const endOffset = 520;

function field(id: string, label: string, x: number, y: number, width: number, height: number, options: Partial<CustomizeReportField> = {}): CustomizeReportField {
  return {
    id: `sq-standard-${id}`, label, binding: "", type: "text", x,
    y: options.atEndOfReport ? y + endOffset : y, width, height,
    fontSize: 10, align: "left", bold: false, color: ink, visible: true,
    ...options,
  };
}

function line(id: string, x: number, y: number, length: number, vertical = false, atEndOfReport = false): CustomizeReportLine {
  return {
    id: `sq-standard-${id}`, label: id, x, y: atEndOfReport ? y + endOffset : y,
    length, thickness: 1, orientation: vertical ? "vertical" : "horizontal",
    color: border, visible: true, atEndOfReport,
  };
}

const fields: CustomizeReportField[] = [
  field("logo", "Company Logo", 34, 22, 185, 62, { type: "image", binding: "logoImageUrl" }),
  field("company", "Company Name", 232, 20, 330, 24, { binding: "companyName", fontSize: 16, bold: true, color: navy, align: "center" }),
  field("address", "Company Address", 222, 48, 350, 30, { binding: "companyAddress", align: "center", fontSize: 9 }),
  field("tin", "Company TIN", 222, 78, 350, 15, { binding: "companyTinLine", align: "center", fontSize: 9 }),
  field("contact", "Company Contact", 222, 95, 350, 19, { binding: "companyContactLine", align: "center", fontSize: 9 }),
  field("tagline", "Company Tagline", 624, 32, 145, 58, { binding: "companyTagline", color: navy, bold: true, fontSize: 11 }),
  field("title", "Document Title", 34, 132, 475, 39, { binding: "reportTitle", color: navy, bold: true, fontSize: 24 }),
  field("number-label", "Document Number Label", 550, 136, 135, 24, { value: "Sales Quotation No.", color: navy, bold: true, fontSize: 11 }),
  field("number", "Document Number", 685, 132, 82, 31, { binding: "documentNo", color: navy, bold: true, align: "right", fontSize: 17 }),
  field("customer-heading", "Customer Information Heading", 34, 184, 490, 25, { value: "Customer Information", backgroundColor: pale, color: navy, bold: true }),
  field("customer-code-label", "Customer Code Label", 42, 217, 117, 18, { value: "Customer Code" }),
  field("customer-code", "Customer Code", 166, 217, 350, 18, { binding: "partyCode" }),
  field("customer-name-label", "Customer Name Label", 42, 241, 117, 18, { value: "Customer Name" }),
  field("customer-name", "Customer Name", 166, 241, 350, 18, { binding: "partyName" }),
  field("customer-address-label", "Address Label", 42, 265, 117, 18, { value: "Address" }),
  field("customer-address", "Customer Address", 166, 265, 350, 40, { binding: "partyAddress", verticalAlign: "top" }),
  field("date-label", "Quotation Date Label", 550, 188, 115, 18, { value: "Quotation Date" }),
  field("date", "Quotation Date", 666, 188, 100, 18, { binding: "documentDate", align: "right" }),
  field("status-label", "Status Label", 550, 215, 115, 18, { value: "Status" }),
  field("status", "Status", 666, 215, 100, 18, { binding: "status", align: "right" }),
  field("reference-label", "Reference Label", 550, 242, 115, 18, { value: "Reference" }),
  field("reference", "Reference", 666, 242, 100, 18, { binding: "referenceNo", align: "right" }),
  field("total-band", "Total Background", 34, 0, 732, 32, { value: "", backgroundColor: pale, atEndOfReport: true, zIndex: 0 }),
  field("total-label", "Total Label", 404, 5, 120, 21, { value: "Total", bold: true, atEndOfReport: true, align: "right" }),
  field("total-quantity", "Total Quantity", 529, 5, 67, 21, { binding: "totalQuantity", bold: true, align: "right", atEndOfReport: true }),
  field("total-amount", "Total Amount", 653, 5, 105, 21, { binding: "totalAmount", bold: true, align: "right", atEndOfReport: true }),
  field("words-heading", "Amount in Words Heading", 34, 46, 352, 24, { value: "Amount in Words", backgroundColor: pale, bold: true, color: navy, atEndOfReport: true }),
  field("words", "Amount in Words", 42, 75, 344, 46, { binding: "amountInWords", atEndOfReport: true, verticalAlign: "top" }),
  field("remarks-heading", "Remarks Heading", 34, 130, 352, 24, { value: "Remarks", backgroundColor: pale, bold: true, color: navy, atEndOfReport: true }),
  field("remarks", "Remarks", 42, 160, 344, 70, { binding: "remarks", atEndOfReport: true, verticalAlign: "top" }),
  field("summary-heading", "Summary Heading", 408, 46, 358, 24, { value: "Summary", backgroundColor: pale, bold: true, color: navy, atEndOfReport: true }),
  field("gross-label", "Gross Amount Label", 416, 77, 170, 19, { value: "DISCT AMT", atEndOfReport: true }),
  field("gross", "Gross Amount", 610, 77, 148, 19, { binding: "grossAmount", align: "right", atEndOfReport: true }),
  field("discount-label", "Discount Label", 416, 105, 170, 19, { value: "LESS DISCR", atEndOfReport: true }),
  field("discount", "Discount", 610, 105, 148, 19, { binding: "discountAmount", align: "right", atEndOfReport: true }),
  field("net-amount-label", "Net Amount Label", 416, 133, 170, 19, { value: "NET AMT", atEndOfReport: true }),
  field("net-amount", "Net Amount", 610, 133, 148, 19, { binding: "netAmount", align: "right", atEndOfReport: true }),
  field("vat-label", "VAT Label", 416, 161, 170, 19, { value: "VAT", atEndOfReport: true }),
  field("vat", "VAT", 610, 161, 148, 19, { binding: "vatAmount", align: "right", atEndOfReport: true }),
  field("net-band", "Net Total Background", 408, 190, 358, 36, { value: "", backgroundColor: pale, atEndOfReport: true, zIndex: 0 }),
  field("net-label", "Net Total Label", 416, 197, 170, 22, { value: "TOTAL AMT", color: navy, bold: true, atEndOfReport: true }),
  field("net", "Net Total", 610, 194, 148, 27, { binding: "totalAmount", color: navy, bold: true, fontSize: 15, align: "right", atEndOfReport: true }),
  field("prepared-label", "Prepared By Label", 42, 252, 220, 19, { value: "Prepared by:", bold: true, atEndOfReport: true }),
  field("prepared-signature", "Prepared Signature", 42, 277, 220, 40, { type: "image", binding: "preparedSignature", atEndOfReport: true }),
  field("prepared", "Prepared By", 42, 320, 220, 20, { binding: "preparedBy", bold: true, atEndOfReport: true }),
  field("checked-label", "Checked By Label", 285, 252, 220, 19, { value: "Checked by:", bold: true, atEndOfReport: true }),
  field("checked-signature", "Checked Signature", 285, 277, 220, 40, { type: "image", binding: "checkedSignature", atEndOfReport: true }),
  field("checked", "Checked By", 285, 320, 220, 20, { binding: "checkedBy", bold: true, atEndOfReport: true }),
  field("approved-label", "Approved By Label", 529, 252, 220, 19, { value: "Approved by:", bold: true, atEndOfReport: true }),
  field("approved-signature", "Approved Signature", 529, 277, 220, 40, { type: "image", binding: "approvedSignature", atEndOfReport: true }),
  field("approved", "Approved By", 529, 320, 220, 20, { binding: "approvedBy", bold: true, atEndOfReport: true }),
  field("footer", "Footer", 34, 365, 732, 20, { binding: "footerText", fontSize: 9, atEndOfReport: true }),
  field("reference-code", "Reference Code", 697, 355, 68, 68, { type: "image", binding: "referenceCodeImage", codeFormat: "qrcode", visible: false, atEndOfReport: true }),
];

const lines: CustomizeReportLine[] = [
  line("header-rule", 34, 121, 732),
  line("customer-bottom", 34, 312, 490),
  line("approval-top", 34, 244, 732, false, true),
  line("approval-left", 34, 244, 100, true, true),
  line("approval-middle-left", 278, 244, 100, true, true),
  line("approval-middle-right", 522, 244, 100, true, true),
  line("approval-right", 766, 244, 100, true, true),
  line("approval-bottom", 34, 344, 732, false, true),
  line("prepared-signature-rule", 42, 317, 220, false, true),
  line("checked-signature-rule", 285, 317, 220, false, true),
  line("approved-signature-rule", 529, 317, 220, false, true),
  line("footer-rule", 34, 357, 732, false, true),
];

export const SalesQuotationStandardDocumentPreset: CustomizeReportLayout = {
  fields,
  lines,
  pageSetup: { format: "A4", orientation: "portrait", width: 794, height: 1123, headerHeight: 0, footerHeight: 32 },
  tableSetup: {
    x: 34, y: 330, width: 732, fontSize: 9, previewRows: 4, rowHeight: 34,
    showBorders: true, showHeader: true, cellPadding: 5,
    color: ink, headerBackgroundColor: pale, headerColor: navy, borderColor: border,
    borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
    columns: [
      { key: "lineNo", label: "#", width: 28, visible: true, align: "center" },
      { key: "itemCode", label: "Item Code", width: 72, visible: true, align: "left" },
      { key: "description", label: "Description", width: 160, visible: true, align: "left" },
      { key: "uom", label: "UOM", width: 47, visible: true, align: "center" },
      { key: "qty", label: "Qty", width: 50, visible: true, align: "right" },
      { key: "unitPrice", label: "Unit Price", width: 80, visible: true, align: "right" },
      { key: "discountAmount", label: "Disc. Amount", width: 75, visible: true, align: "right" },
      { key: "taxCode", label: "Tax Code", width: 45, visible: true, align: "center" },
      { key: "vatAmount", label: "Tax Amount", width: 80, visible: true, align: "right" },
      { key: "amount", label: "Amount", width: 90, visible: true, align: "right" },
    ],
  },
  marginSetup: { visible: true, top: 24, right: 28, bottom: 28, left: 28 },
};
