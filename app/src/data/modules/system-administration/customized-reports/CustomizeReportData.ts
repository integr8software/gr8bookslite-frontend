import type {
  CustomizeReportField,
  CustomizeReportLine,
  CustomizeReportLayout,
  CustomizeReportMarginSetup,
  CustomizeReportModuleOption,
  CustomizeReportPageSetup,
  CustomizeReportPaperFormat,
  CustomizeReportPresetTemplate,
  CustomizeReportSampleData as CustomizeReportSampleDataType,
  CustomizeReportTableSetup,
} from "@/app/src/types/modules/system-administration/customized-reports/CustomizeReportTypes";
import { DefaultTableColumns } from "@/app/src/ui/modules/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import { PurchaseOrderStandardDocumentPreset } from "@/app/src/data/modules/system-administration/customized-reports/PurchaseOrderStandardDocumentPreset";
import { AccountsPayableVoucherStandardDocumentPreset } from "@/app/src/data/modules/system-administration/customized-reports/AccountsPayableVoucherStandardDocumentPreset";

export const CustomizeReportStorageKey = "gr8booksneo.customizeReport.layout.v1";

export const CustomizeReportPaperSizes: Record<CustomizeReportPaperFormat, { width: number; height: number }> = {
  A3: {
    width: 1123,
    height: 1587,
  },
  A4: {
    width: 794,
    height: 1123,
  },
  A5: {
    width: 559,
    height: 794,
  },
  B4: {
    width: 944,
    height: 1334,
  },
  B5: {
    width: 667,
    height: 944,
  },
  Executive: {
    width: 696,
    height: 1008,
  },
  Folio: {
    width: 816,
    height: 1248,
  },
  Legal: {
    width: 816,
    height: 1344,
  },
  Letter: {
    width: 816,
    height: 1056,
  },
  Statement: {
    width: 528,
    height: 816,
  },
  Tabloid: {
    width: 1056,
    height: 1632,
  },
  Custom: {
    width: 816,
    height: 1056,
  },
};

export const CustomizeReportPaperSizeOptions: Array<{
  format: CustomizeReportPaperFormat;
  label: string;
}> = [
  { format: "Letter", label: "Letter" },
  { format: "Legal", label: "Legal" },
  { format: "A4", label: "A4" },
  { format: "A3", label: "A3" },
  { format: "A5", label: "A5" },
  { format: "B4", label: "B4" },
  { format: "B5", label: "B5" },
  { format: "Executive", label: "Executive" },
  { format: "Folio", label: "Folio" },
  { format: "Statement", label: "Statement" },
  { format: "Tabloid", label: "Tabloid" },
  { format: "Custom", label: "Custom size" },
];

export const CustomizeReportPaperSourceOptions = ["Default tray", "Tray 1", "Manual feed", "Envelope feeder"];

export const CustomizeReportDefaultPageSetup: CustomizeReportPageSetup = {
  format: "Letter",
  orientation: "portrait",
  width: CustomizeReportPaperSizes.Letter.width,
  height: CustomizeReportPaperSizes.Letter.height,
  applyTo: "whole-document",
  firstPageSource: "Default tray",
  footerHeight: 96,
  headerHeight: 104,
  otherPagesSource: "Default tray",
  showSectionGuides: true,
};

export const ReceiptCustomizeReportModuleIds = [
  "cash-receipt-official-receipt",
  "cash-receipt-collection-receipt",
  "cash-receipt-acknowledgement-receipt",
  "cash-receipt-provisional-receipt",
] as const;

const ReceiptCustomizeReportGroupId = "receipt-default";

const receiptField = (
  id: string,
  label: string,
  value: Omit<CustomizeReportField, "id" | "label" | "type" | "visible"> &
    Pick<CustomizeReportField, "type"> &
    Partial<Pick<CustomizeReportField, "visible">>,
): CustomizeReportField => ({
  id,
  label,
  visible: true,
  groupId: ReceiptCustomizeReportGroupId,
  ...value,
});

const receiptLine = (
  id: string,
  label: string,
  value: Omit<CustomizeReportLine, "id" | "label" | "visible"> & Partial<Pick<CustomizeReportLine, "visible">>,
): CustomizeReportLine => ({
  id,
  label,
  visible: true,
  groupId: ReceiptCustomizeReportGroupId,
  ...value,
});

export const ReceiptCustomizeReportPageSetup: CustomizeReportPageSetup = {
  ...CustomizeReportDefaultPageSetup,
  format: "Letter",
  orientation: "portrait",
  width: CustomizeReportPaperSizes.Letter.width,
  height: CustomizeReportPaperSizes.Letter.height,
  headerHeight: 96,
  footerHeight: 48,
};

export const ReceiptCustomizeReportFields: CustomizeReportField[] = [
  receiptField("receipt-left-title", "In Payment Of", {
    binding: "",
    value: "IN PAYMENT OF",
    type: "text",
    x: 65,
    y: 42,
    width: 168,
    height: 16,
    fontSize: 9,
    align: "center",
    bold: true,
  }),
  receiptField("receipt-total-label", "Total Amount Due Label", {
    binding: "",
    value: "TOTAL AMOUNT DUE",
    type: "text",
    x: 43,
    y: 244,
    width: 122,
    height: 16,
    fontSize: 9,
    align: "left",
    bold: true,
  }),
  receiptField("receipt-total-amount", "Total Amount Due", {
    binding: "totalAmount",
    type: "text",
    x: 168,
    y: 244,
    width: 88,
    height: 16,
    fontSize: 9,
    align: "right",
    bold: true,
  }),
  receiptField("receipt-form-payment-title", "Form Of Payment", {
    binding: "",
    value: "FORM OF PAYMENT",
    type: "text",
    x: 96,
    y: 268,
    width: 110,
    height: 14,
    fontSize: 8,
    align: "center",
    bold: true,
  }),
  receiptField("receipt-cash-payment", "Cash Payment", {
    binding: "",
    value: "[ ]  CASH PAYMENT",
    type: "text",
    x: 47,
    y: 290,
    width: 130,
    height: 14,
    fontSize: 9,
    align: "left",
    bold: true,
  }),
  receiptField("receipt-check-payment", "Check Payment", {
    binding: "",
    value: "[ ]  CHECK PAYMENT",
    type: "text",
    x: 47,
    y: 314,
    width: 140,
    height: 14,
    fontSize: 9,
    align: "left",
    bold: true,
  }),
  receiptField("receipt-check-no", "Check No.", {
    binding: "",
    value: "CHECK NO.",
    type: "text",
    x: 42,
    y: 338,
    width: 90,
    height: 14,
    fontSize: 9,
    align: "left",
    bold: true,
  }),
  receiptField("receipt-bank-branch", "Bank/Branch", {
    binding: "",
    value: "BANK/BRANCH",
    type: "text",
    x: 42,
    y: 362,
    width: 100,
    height: 14,
    fontSize: 9,
    align: "left",
    bold: true,
  }),
  receiptField("receipt-check-date", "Check Date", {
    binding: "",
    value: "CHECK DATE",
    type: "text",
    x: 42,
    y: 386,
    width: 90,
    height: 14,
    fontSize: 9,
    align: "left",
    bold: true,
  }),
  receiptField("receipt-logo", "Logo", {
    binding: "",
    value: "integr8\nSoftware Solutions, Inc.",
    type: "text",
    x: 282,
    y: 36,
    width: 82,
    height: 62,
    fontSize: 8,
    color: "#2563eb",
    align: "center",
    bold: true,
  }),
  receiptField("companyName", "Company Name", {
    binding: "companyName",
    type: "text",
    x: 486,
    y: 25,
    width: 300,
    height: 20,
    fontSize: 15,
    align: "center",
    bold: true,
  }),
  receiptField("vatRegTin", "Non VAT Reg TIN", {
    binding: "vatRegTin",
    type: "text",
    x: 496,
    y: 48,
    width: 276,
    height: 14,
    fontSize: 9,
    align: "center",
    bold: false,
  }),
  receiptField("companyAddress", "Company Address", {
    binding: "companyAddress",
    type: "text",
    x: 402,
    y: 66,
    width: 360,
    height: 14,
    fontSize: 8,
    align: "center",
    bold: false,
  }),
  receiptField("telephoneNo", "Telephone No", {
    binding: "telephoneNo",
    type: "text",
    x: 518,
    y: 98,
    width: 212,
    height: 14,
    fontSize: 8,
    align: "center",
    bold: false,
  }),
  receiptField("reportTitle", "Report Title", {
    binding: "reportTitle",
    type: "text",
    x: 267,
    y: 135,
    width: 280,
    height: 22,
    fontSize: 16,
    align: "left",
    bold: true,
  }),
  receiptField("receipt-date-label", "Date Label", {
    binding: "",
    value: "Date",
    type: "text",
    x: 619,
    y: 136,
    width: 48,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("documentDate", "Date", {
    binding: "documentDate",
    type: "date",
    x: 654,
    y: 136,
    width: 124,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("receipt-received-from-label", "Received From Label", {
    binding: "",
    value: "Received from",
    type: "text",
    x: 267,
    y: 176,
    width: 96,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("partyName", "Received From", {
    binding: "partyName",
    type: "text",
    x: 359,
    y: 176,
    width: 420,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("receipt-address-label", "Address Label", {
    binding: "",
    value: "Address",
    type: "text",
    x: 267,
    y: 201,
    width: 68,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("receipt-address", "Address", {
    binding: "address",
    type: "text",
    x: 323,
    y: 201,
    width: 456,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("receipt-tin-label", "TIN Label", {
    binding: "",
    value: "TIN:",
    type: "text",
    x: 267,
    y: 224,
    width: 38,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("receipt-tin", "TIN", {
    binding: "tin",
    type: "text",
    x: 299,
    y: 224,
    width: 211,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("receipt-business-style-label", "Business Style Label", {
    binding: "",
    value: "Business Style",
    type: "text",
    x: 514,
    y: 224,
    width: 100,
    height: 16,
    fontSize: 10,
    align: "center",
    bold: false,
  }),
  receiptField("receipt-business-style", "Business Style", {
    binding: "businessStyle",
    type: "text",
    x: 603,
    y: 224,
    width: 176,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("receipt-amount-label", "Amount Label", {
    binding: "",
    value: "the amount of",
    type: "text",
    x: 267,
    y: 248,
    width: 88,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("amountInWords", "Amount In Words", {
    binding: "amountInWords",
    type: "text",
    x: 347,
    y: 248,
    width: 432,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("receipt-peso-open", "Peso Open Parenthesis", {
    binding: "",
    value: "(  P",
    type: "text",
    x: 607,
    y: 274,
    width: 38,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("receipt-amount-number", "Amount Number", {
    binding: "totalAmount",
    type: "text",
    x: 619,
    y: 274,
    width: 153,
    height: 16,
    fontSize: 10,
    align: "right",
    bold: false,
  }),
  receiptField("receipt-peso-close", "Peso Close Parenthesis", {
    binding: "",
    value: ")",
    type: "text",
    x: 778,
    y: 274,
    width: 16,
    height: 16,
    fontSize: 10,
    align: "right",
    bold: false,
  }),
  receiptField("receipt-partial-label", "Partial Payment Label", {
    binding: "",
    value: "as partial/full payment of",
    type: "text",
    x: 267,
    y: 322,
    width: 152,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("purpose", "Payment Purpose", {
    binding: "purpose",
    type: "text",
    x: 388,
    y: 322,
    width: 391,
    height: 16,
    fontSize: 10,
    align: "left",
    bold: false,
  }),
  receiptField("receipt-signature-label", "Authorized Signature Label", {
    binding: "",
    value: "Authorized Signature",
    type: "text",
    x: 641,
    y: 412,
    width: 150,
    height: 14,
    fontSize: 8,
    align: "center",
    bold: false,
  }),
  receiptField("receipt-input-tax-notice", "Input Tax Notice", {
    binding: "",
    value: '"THIS DOCUMENT IS NOT VALID FOR CLAIM OF INPUT TAX"',
    type: "text",
    x: 357,
    y: 439,
    width: 340,
    height: 18,
    fontSize: 12,
    align: "center",
    bold: true,
    underline: true,
  }),
];

export const ReceiptCustomizeReportLines: CustomizeReportLine[] = [
  receiptLine("receipt-left-top", "Payment Box Top", {
    x: 39,
    y: 38,
    length: 221,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-left-bottom", "Payment Box Bottom", {
    x: 39,
    y: 388,
    length: 221,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-left-left", "Payment Box Left", {
    x: 39,
    y: 38,
    length: 350,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
  }),
  receiptLine("receipt-left-right", "Payment Box Right", {
    x: 260,
    y: 38,
    length: 350,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
  }),
  receiptLine("receipt-left-title-bottom", "Payment Title Bottom", {
    x: 39,
    y: 62,
    length: 221,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-left-table-bottom", "Payment Table Bottom", {
    x: 39,
    y: 240,
    length: 221,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-left-total-bottom", "Payment Total Bottom", {
    x: 39,
    y: 263,
    length: 221,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-left-form-bottom", "Payment Form Bottom", {
    x: 39,
    y: 286,
    length: 221,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-left-cash-bottom", "Payment Cash Bottom", {
    x: 39,
    y: 309,
    length: 221,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-left-check-bottom", "Payment Check Bottom", {
    x: 39,
    y: 326,
    length: 221,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-left-check-no-bottom", "Payment Check No Bottom", {
    x: 39,
    y: 349,
    length: 221,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-left-bank-bottom", "Payment Bank Bottom", {
    x: 39,
    y: 371,
    length: 221,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-left-column", "Payment Column Divider", {
    x: 167,
    y: 62,
    length: 326,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
  }),
  receiptLine("receipt-date-line", "Date Line", { x: 654, y: 148, length: 124, thickness: 1, orientation: "horizontal", color: "#000000" }),
  receiptLine("receipt-received-line", "Received From Line", {
    x: 359,
    y: 188,
    length: 420,
    thickness: 2,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-address-line", "Address Line", {
    x: 323,
    y: 212,
    length: 456,
    thickness: 2,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-tin-line", "TIN Line", { x: 299, y: 235, length: 211, thickness: 1, orientation: "horizontal", color: "#000000" }),
  receiptLine("receipt-business-line", "Business Style Line", {
    x: 603,
    y: 235,
    length: 176,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-amount-words-line", "Amount Words Line", {
    x: 347,
    y: 258,
    length: 432,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-amount-second-line", "Amount Second Line", {
    x: 276,
    y: 283,
    length: 325,
    thickness: 2,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-amount-number-line", "Amount Number Line", {
    x: 619,
    y: 283,
    length: 153,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-purpose-line", "Purpose Line", {
    x: 388,
    y: 330,
    length: 391,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-purpose-second-line", "Purpose Second Line", {
    x: 270,
    y: 355,
    length: 509,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  receiptLine("receipt-signature-line", "Authorized Signature Line", {
    x: 611,
    y: 410,
    length: 165,
    thickness: 2,
    orientation: "horizontal",
    color: "#000000",
  }),
];

export const ReceiptCustomizeReportTableSetup: CustomizeReportTableSetup = {
  x: 39,
  y: 62,
  width: 221,
  fontSize: 8,
  fontFamily: "Arial, Helvetica, sans-serif",
  color: "#000000",
  bold: true,
  italic: false,
  underline: false,
  previewRows: 8,
  rowHeight: 22,
  showBorders: true,
  showHeader: true,
  borderSetup: {
    top: false,
    right: false,
    bottom: false,
    left: false,
    insideHorizontal: true,
    insideVertical: true,
  },
  columns: [
    { key: "account", label: "Account", width: 0, visible: false, align: "left" },
    { key: "payee", label: "Payee", width: 0, visible: false, align: "left" },
    { key: "particulars", label: "PARTICULARS", width: 128, visible: true, align: "center" },
    { key: "costCenter", label: "Cost Center", width: 0, visible: false, align: "left" },
    { key: "debit", label: "Debit", width: 0, visible: false, align: "right" },
    { key: "credit", label: "Credit", width: 0, visible: false, align: "right" },
    { key: "amount", label: "AMOUNT", width: 93, visible: true, align: "center" },
  ],
};

export const ReceiptCustomizeReportMarginSetup: CustomizeReportMarginSetup = {
  visible: true,
  top: 18,
  right: 18,
  bottom: 18,
  left: 18,
};

export const ReceiptCustomizeReportLayout: CustomizeReportLayout = {
  fields: ReceiptCustomizeReportFields,
  lines: ReceiptCustomizeReportLines,
  pageSetup: ReceiptCustomizeReportPageSetup,
  tableSetup: ReceiptCustomizeReportTableSetup,
  marginSetup: ReceiptCustomizeReportMarginSetup,
};

const PurchaseRequestReportId = "purchasing-purchase-request";
export const PurchaseRequestDefaultGroupId = "purchase-request-default";
const PurchaseRequestNavy = "#12305f";
const PurchaseRequestBlue = "#1786d1";

const purchaseRequestField = (
  id: string,
  label: string,
  value: Omit<CustomizeReportField, "id" | "label" | "type" | "visible"> &
    Pick<CustomizeReportField, "type"> &
    Partial<Pick<CustomizeReportField, "visible">>,
): CustomizeReportField => ({
  id,
  label,
  visible: true,
  ...value,
});

export const PurchaseRequestCustomizeReportFields: CustomizeReportField[] = [
  purchaseRequestField("pr-logo", "Company Logo", {
    binding: "logoImageUrl",
    type: "image",
    x: 28,
    y: 28,
    width: 225,
    height: 50,
    fontSize: 12,
    align: "left",
    bold: false,
  }),
  purchaseRequestField("companyName", "Company Name", {
    binding: "companyName",
    type: "text",
    x: 286,
    y: 28,
    width: 460,
    height: 18,
    fontSize: 14,
    color: "#111827",
    align: "left",
    bold: true,
  }),
  purchaseRequestField("companyAddress", "Company Address", {
    binding: "companyAddress",
    type: "text",
    x: 286,
    y: 49,
    width: 460,
    height: 30,
    fontSize: 8,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("telephoneNo", "Contact Number and Website", {
    binding: "companyContactLine",
    type: "text",
    x: 286,
    y: 79,
    width: 460,
    height: 14,
    fontSize: 8,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("vatRegTin", "TIN Number", {
    binding: "companyTinLine",
    type: "text",
    x: 286,
    y: 94,
    width: 460,
    height: 14,
    fontSize: 8,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("pr-values", "Header Company Brand", {
    binding: "companyName",
    type: "text",
    x: 606,
    y: 27,
    width: 142,
    height: 50,
    fontSize: 9,
    color: PurchaseRequestNavy,
    align: "left",
    bold: true,
    visible: false,
  }),
  purchaseRequestField("pr-values-tagline", "Header Company Website", {
    binding: "companyWebsite",
    type: "text",
    x: 606,
    y: 78,
    width: 142,
    height: 14,
    fontSize: 9,
    color: "#111827",
    align: "left",
    bold: false,
    visible: false,
  }),
  purchaseRequestField("reportTitle", "Report Title", {
    binding: "reportTitle",
    type: "text",
    x: 28,
    y: 126,
    width: 510,
    height: 36,
    fontSize: 27,
    color: PurchaseRequestNavy,
    align: "left",
    bold: true,
  }),
  purchaseRequestField("pr-subtitle", "Report Subtitle", {
    binding: "",
    value: "Request for goods or services needed for the business.",
    type: "text",
    x: 29,
    y: 164,
    width: 480,
    height: 16,
    fontSize: 10,
    color: "#1f2937",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("pr-panel-background", "PR Summary Background", {
    binding: "",
    value: "",
    type: "text",
    x: 588,
    y: 120,
    width: 178,
    height: 112,
    fontSize: 1,
    backgroundColor: "#edf3fb",
    align: "left",
    bold: false,
    zIndex: 0,
  }),
  purchaseRequestField("pr-number-label", "PR No. Label", {
    binding: "",
    value: "PR No.",
    type: "text",
    x: 604,
    y: 137,
    width: 48,
    height: 17,
    fontSize: 10,
    color: "#111827",
    align: "left",
    bold: true,
  }),
  purchaseRequestField("documentNo", "PR Number", {
    binding: "documentNo",
    type: "text",
    x: 658,
    y: 132,
    width: 100,
    height: 24,
    fontSize: 18,
    color: PurchaseRequestNavy,
    align: "left",
    bold: true,
  }),
  purchaseRequestField("pr-date-label", "Date Label", {
    binding: "",
    value: "Date",
    type: "text",
    x: 604,
    y: 172,
    width: 48,
    height: 17,
    fontSize: 10,
    color: "#111827",
    align: "left",
    bold: true,
  }),
  purchaseRequestField("documentDate", "PR Date", {
    binding: "documentDate",
    type: "date",
    x: 658,
    y: 171,
    width: 100,
    height: 17,
    fontSize: 9,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("pr-status-label", "Status Label", {
    binding: "",
    value: "Status",
    type: "text",
    x: 604,
    y: 208,
    width: 48,
    height: 17,
    fontSize: 10,
    color: "#111827",
    align: "left",
    bold: true,
  }),
  purchaseRequestField("status", "Status", {
    binding: "status",
    type: "text",
    x: 658,
    y: 204,
    width: 100,
    height: 25,
    fontSize: 11,
    color: PurchaseRequestBlue,
    backgroundColor: "#d8ecff",
    align: "center",
    bold: true,
  }),
  purchaseRequestField("pr-requested-label", "Requested By Label", {
    binding: "",
    value: "Requested By\nDepartment / RC\nProject\nPurchase Type\nSupplier (Preferred)\nRequired Date\nCurrency",
    type: "text",
    x: 29,
    y: 211,
    width: 132,
    height: 112,
    fontSize: 9,
    lineHeight: 16,
    color: "#111827",
    align: "left",
    bold: true,
  }),
  purchaseRequestField("pr-detail-colons", "Request Detail Separators", {
    binding: "",
    value: ":\n:\n:\n:\n:\n:\n:",
    type: "text",
    x: 170,
    y: 211,
    width: 10,
    height: 112,
    fontSize: 9,
    lineHeight: 16,
    color: "#111827",
    align: "left",
    bold: true,
  }),
  purchaseRequestField("requestedBy", "Requested By", {
    binding: "requestedBy",
    type: "text",
    x: 190,
    y: 211,
    width: 380,
    height: 14,
    fontSize: 9,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("department", "Department / RC", {
    binding: "department",
    type: "text",
    x: 190,
    y: 227,
    width: 380,
    height: 14,
    fontSize: 9,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("project", "Project", {
    binding: "project",
    type: "text",
    x: 190,
    y: 243,
    width: 380,
    height: 14,
    fontSize: 9,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("purchaseType", "Purchase Type", {
    binding: "purchaseType",
    type: "text",
    x: 190,
    y: 259,
    width: 380,
    height: 14,
    fontSize: 9,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("supplier", "Preferred Supplier", {
    binding: "supplier",
    type: "text",
    x: 190,
    y: 275,
    width: 380,
    height: 14,
    fontSize: 9,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("requiredDate", "Required Date", {
    binding: "requiredDate",
    type: "date",
    x: 190,
    y: 291,
    width: 380,
    height: 14,
    fontSize: 9,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("currencyDetails", "Currency and Exchange Rate", {
    binding: "currencyDetails",
    type: "text",
    x: 190,
    y: 307,
    width: 380,
    height: 14,
    fontSize: 9,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("pr-purpose-label", "Purpose Label", {
    binding: "",
    value: "Purpose / Justification:",
    type: "text",
    x: 29,
    y: 614,
    width: 170,
    height: 16,
    fontSize: 9,
    color: "#111827",
    align: "left",
    bold: true,
  }),
  purchaseRequestField("purpose", "Purpose / Justification", {
    binding: "purpose",
    type: "text",
    x: 29,
    y: 635,
    width: 737,
    height: 45,
    fontSize: 9,
    color: "#111827",
    backgroundColor: "#f6f8fb",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("pr-prepared-label", "Prepared By Label", {
    binding: "",
    value: "Prepared by:",
    type: "text",
    x: 29,
    y: 692,
    width: 173,
    height: 24,
    fontSize: 9,
    color: "#111827",
    backgroundColor: "#eef3fb",
    align: "left",
    bold: true,
    zIndex: 0,
  }),
  purchaseRequestField("preparedBy", "Prepared By", {
    binding: "preparedBy",
    type: "text",
    x: 38,
    y: 760,
    width: 155,
    height: 17,
    fontSize: 9,
    color: "#111827",
    align: "left",
    bold: true,
  }),
  purchaseRequestField("preparedByRole", "Prepared By Role", {
    binding: "preparedByRole",
    type: "text",
    x: 38,
    y: 779,
    width: 155,
    height: 16,
    fontSize: 8,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("pr-reviewed-label", "Reviewed By Label", {
    binding: "",
    value: "Reviewed by:",
    type: "text",
    x: 202,
    y: 692,
    width: 175,
    height: 24,
    fontSize: 9,
    color: "#111827",
    backgroundColor: "#eef3fb",
    align: "left",
    bold: true,
    zIndex: 0,
  }),
  purchaseRequestField("reviewedBy", "Reviewed By", {
    binding: "reviewedBy",
    type: "text",
    x: 213,
    y: 760,
    width: 155,
    height: 17,
    fontSize: 9,
    color: "#111827",
    align: "left",
    bold: true,
  }),
  purchaseRequestField("reviewedByRole", "Reviewed By Role", {
    binding: "reviewedByRole",
    type: "text",
    x: 213,
    y: 779,
    width: 155,
    height: 16,
    fontSize: 8,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("pr-approved-label", "Approved By Label", {
    binding: "",
    value: "Approved by:",
    type: "text",
    x: 377,
    y: 692,
    width: 175,
    height: 24,
    fontSize: 9,
    color: "#111827",
    backgroundColor: "#eef3fb",
    align: "left",
    bold: true,
    zIndex: 0,
  }),
  purchaseRequestField("approvedBy", "Approved By", {
    binding: "approvedBy",
    type: "text",
    x: 388,
    y: 760,
    width: 155,
    height: 17,
    fontSize: 9,
    color: "#111827",
    align: "left",
    bold: true,
  }),
  purchaseRequestField("approvedByRole", "Approved By Role", {
    binding: "approvedByRole",
    type: "text",
    x: 388,
    y: 779,
    width: 155,
    height: 16,
    fontSize: 8,
    color: "#111827",
    align: "left",
    bold: false,
  }),
  purchaseRequestField("pr-reference-label", "Reference Number Label", {
    binding: "",
    value: "Reference No.:",
    type: "text",
    x: 552,
    y: 692,
    width: 214,
    height: 24,
    fontSize: 9,
    color: "#111827",
    backgroundColor: "#eef3fb",
    align: "left",
    bold: true,
    zIndex: 0,
  }),
  purchaseRequestField("pr-reference-number", "Reference Number", {
    binding: "documentNo",
    type: "text",
    x: 574,
    y: 730,
    width: 170,
    height: 28,
    fontSize: 18,
    color: PurchaseRequestNavy,
    align: "center",
    bold: true,
  }),
  purchaseRequestField("pr-barcode", "Reference Code", {
    binding: "documentNo",
    type: "text",
    codeFormat: "barcode",
    x: 574,
    y: 760,
    width: 170,
    height: 50,
    fontSize: 17,
    fontFamily: "monospace",
    color: PurchaseRequestNavy,
    align: "center",
    bold: true,
  }),
  purchaseRequestField("pr-footer-brand", "Footer Company Name", {
    binding: "companyName",
    type: "text",
    x: 29,
    y: 845,
    width: 220,
    height: 38,
    fontSize: 15,
    color: PurchaseRequestNavy,
    align: "left",
    bold: true,
  }),
  purchaseRequestField("pr-footer-values", "Footer Company Contact", {
    binding: "telephoneNo",
    type: "text",
    x: 286,
    y: 851,
    width: 250,
    height: 18,
    fontSize: 10,
    color: PurchaseRequestNavy,
    align: "center",
    bold: false,
  }),
  purchaseRequestField("pr-footer-site", "Footer Website", {
    binding: "companyWebsite",
    type: "text",
    x: 604,
    y: 851,
    width: 162,
    height: 18,
    fontSize: 9,
    color: PurchaseRequestNavy,
    align: "right",
    bold: false,
  }),
];

export function migratePurchaseRequestCustomizeReportFields(fields: CustomizeReportField[]): CustomizeReportField[] {
  const defaultFieldsById = new Map(PurchaseRequestCustomizeReportFields.map((field) => [field.id, field]));
  const legacyReferenceBranding: Record<string, string> = {
    "pr-values": "People\nProcess\nTechnology",
    "pr-values-tagline": "for a Better Tomorrow",
    "pr-footer-brand": "INTEGR8\nSOFTWARE SOLUTIONS, INC.",
    "pr-footer-values": "Digitize   •   Simplify   •   Grow",
    "pr-footer-site": "www.integr8.com.ph",
  };
  const legacyGeometry: Record<string, Partial<Pick<CustomizeReportField, "x" | "y" | "width" | "height" | "fontSize">>> = {
    "pr-purpose-label": { x: 29, y: 616, width: 170, height: 16, fontSize: 9 },
    purpose: { x: 40, y: 641, width: 714, height: 32, fontSize: 9 },
    "pr-prepared-label": { x: 38, y: 700, width: 130, height: 16, fontSize: 9 },
    "pr-reviewed-label": { x: 213, y: 700, width: 130, height: 16, fontSize: 9 },
    "pr-approved-label": { x: 388, y: 700, width: 130, height: 16, fontSize: 9 },
    "pr-reference-label": { x: 574, y: 700, width: 150, height: 16, fontSize: 9 },
    "pr-barcode": { x: 574, y: 767, width: 170, height: 26, fontSize: 17 },
    "pr-requested-label": { x: 29, y: 211, width: 130, height: 112, fontSize: 9 },
    "pr-detail-colons": { x: 163, y: 211, width: 12, height: 112, fontSize: 9 },
    requestedBy: { x: 184, y: 211, width: 375, height: 14, fontSize: 9 },
    department: { x: 184, y: 227, width: 375, height: 14, fontSize: 9 },
    project: { x: 184, y: 243, width: 375, height: 14, fontSize: 9 },
    purchaseType: { x: 184, y: 259, width: 375, height: 14, fontSize: 9 },
    supplier: { x: 184, y: 275, width: 375, height: 14, fontSize: 9 },
    requiredDate: { x: 184, y: 291, width: 375, height: 14, fontSize: 9 },
    currencyDetails: { x: 184, y: 307, width: 375, height: 14, fontSize: 9 },
    "pr-panel-background": { x: 588, y: 120, width: 178, height: 128 },
    "pr-number-label": { x: 604, y: 137, width: 60, height: 17 },
    documentNo: { x: 664, y: 132, width: 90, height: 24 },
    "pr-date-label": { x: 604, y: 172, width: 60, height: 17 },
    documentDate: { x: 664, y: 171, width: 94, height: 17, fontSize: 10 },
    "pr-status-label": { x: 604, y: 208, width: 60, height: 17 },
    status: { x: 664, y: 204, width: 90, height: 25 },
    "pr-values": { x: 606, y: 27, width: 92, height: 50, fontSize: 11 },
    "pr-values-tagline": { x: 606, y: 78, width: 142, height: 14, fontSize: 9 },
    "pr-footer-brand": { x: 29, y: 1030, width: 220, height: 38, fontSize: 15 },
    "pr-footer-values": { x: 286, y: 1046, width: 250, height: 18, fontSize: 10 },
    "pr-footer-site": { x: 604, y: 1046, width: 162, height: 18, fontSize: 9 },
  };

  return fields.map((field) => {
    const previousGeometry = legacyGeometry[field.id];
    const defaultField = defaultFieldsById.get(field.id);
    const isUnchangedHeader =
      ["companyName", "companyAddress", "telephoneNo", "vatRegTin"].includes(field.id) &&
      field.x === 286 &&
      field.width === 285 &&
      field.binding === defaultField?.binding;
    if (isUnchangedHeader && defaultField) {
      const oldFontSize = field.id === "companyName" ? 11 : 8;
      return {
        ...field,
        width: defaultField.width,
        fontSize: field.fontSize === oldFontSize ? defaultField.fontSize : field.fontSize,
      };
    }

    const isDuplicateDefaultBrand =
      ((field.id === "pr-values" && field.x === 606 && field.y === 27 && field.width === 142 && field.binding === "companyName") ||
        (field.id === "pr-values-tagline" && field.x === 606 && field.y === 78 && field.width === 142 && field.binding === "companyWebsite")) &&
      !field.value;
    if (isDuplicateDefaultBrand) {
      return { ...field, visible: false };
    }

    const isUnchangedFooter =
      ["pr-footer-brand", "pr-footer-values", "pr-footer-site"].includes(field.id) &&
      field.x === defaultField?.x &&
      field.y === previousGeometry?.y &&
      field.width === defaultField?.width &&
      (field.binding === defaultField?.binding || (field.id === "pr-footer-values" && field.binding === "companyContactLine"));
    if (isUnchangedFooter && defaultField) {
      return { ...field, y: defaultField.y, binding: defaultField.binding };
    }

    const legacyBrandingValue = legacyReferenceBranding[field.id];
    const matchesPreviousGeometry =
      previousGeometry && Object.entries(previousGeometry).every(([key, value]) => field[key as keyof CustomizeReportField] === value);
    const matchesReferenceBranding =
      legacyBrandingValue === undefined || (field.binding === "" && field.value === legacyBrandingValue);
    const matchesUnalignedDetailField =
      ["pr-requested-label", "pr-detail-colons"].includes(field.id) &&
      field.lineHeight === undefined &&
      field.x === defaultField?.x &&
      field.y === defaultField?.y &&
      field.width === defaultField?.width &&
      field.height === defaultField?.height &&
      (field.fontSize === defaultField?.fontSize || field.fontSize === 10);

    if (!previousGeometry || !defaultField || !((matchesPreviousGeometry && matchesReferenceBranding) || matchesUnalignedDetailField)) {
      return field;
    }

    return {
      ...field,
      x: defaultField.x,
      y: defaultField.y,
      width: defaultField.width,
      height: defaultField.height,
      fontSize: defaultField.fontSize,
      lineHeight: defaultField.lineHeight,
      backgroundColor: defaultField.backgroundColor,
      ...(["pr-values", "pr-values-tagline", "pr-footer-brand", "pr-footer-values", "pr-footer-site"].includes(field.id)
        ? {
            binding: defaultField.binding,
            value: defaultField.value,
            label: defaultField.label,
            visible: defaultField.visible,
          }
        : {}),
      ...(field.id === "pr-barcode"
        ? {
            binding: field.binding === "barcodeText" ? defaultField.binding : field.binding,
            codeFormat: field.codeFormat || defaultField.codeFormat,
            label: field.label === "Reference Barcode" ? defaultField.label : field.label,
          }
        : {}),
      ...(["pr-prepared-label", "pr-reviewed-label", "pr-approved-label", "pr-reference-label"].includes(field.id)
        ? { zIndex: defaultField.zIndex }
        : {}),
      ...(field.id === "pr-purpose-label" && field.value === "Purpose / Justification :" ? { value: defaultField.value } : {}),
      ...(field.id === "pr-requested-label" &&
      field.value === "REQUESTED BY\nDEPARTMENT / RC\nPROJECT\nPURCHASE TYPE\nSUPPLIER (Preferred)\nREQUIRED DATE\nCURRENCY"
        ? { value: defaultField.value }
        : {}),
    };
  });
}

export function cleanPurchaseRequestCustomizeReportLines(_lines: CustomizeReportLine[]): CustomizeReportLine[] {
  return [];
}

export const PurchaseRequestCustomizeReportLines: CustomizeReportLine[] = [];

export const PurchaseRequestCustomizeReportTableSetup: CustomizeReportTableSetup = {
  x: 29,
  y: 340,
  width: 737,
  fontSize: 8,
  fontFamily: "Arial, Helvetica, sans-serif",
  color: "#111827",
  headerBackgroundColor: "#174d7d",
  headerColor: "#ffffff",
  bold: false,
  previewRows: 5,
  rowHeight: 39,
  showBorders: false,
  showHeader: true,
  borderSetup: { top: false, right: false, bottom: false, left: false, insideHorizontal: false, insideVertical: false },
  headerBottomBorder: false,
  columns: [
    { key: "lineNo", label: "No.", width: 36, visible: true, align: "center" },
    { key: "itemCode", label: "Item Code", width: 78, visible: true, align: "left" },
    { key: "description", label: "Description", width: 145, visible: true, align: "left" },
    { key: "uom", label: "UOM", width: 50, visible: true, align: "center" },
    { key: "qty", label: "Qty", width: 42, visible: true, align: "right" },
    { key: "unitCost", label: "Est. Unit Cost", width: 90, visible: true, align: "right" },
    { key: "amount", label: "Est. Amount", width: 92, visible: true, align: "right" },
    { key: "costCenter", label: "Cost Center / RC", width: 120, visible: true, align: "left" },
    { key: "remarks", label: "Remarks", width: 84, visible: true, align: "left" },
  ],
};

export function getPurchaseRequestCustomizeReportTableSetup(tableSetup?: CustomizeReportTableSetup): CustomizeReportTableSetup {
  const savedColumns = tableSetup?.columns ?? [];

  return {
    ...PurchaseRequestCustomizeReportTableSetup,
    ...(tableSetup ?? {}),
    showBorders: false,
    headerBottomBorder: false,
    borderSetup: {
      ...PurchaseRequestCustomizeReportTableSetup.borderSetup,
    },
    columns: PurchaseRequestCustomizeReportTableSetup.columns.map((column) => ({
      ...column,
      ...(savedColumns.find((savedColumn) => savedColumn.key === column.key) ?? {}),
    })),
  };
}

export const PurchaseRequestCustomizeReportLayout: CustomizeReportLayout = {
  fields: PurchaseRequestCustomizeReportFields,
  lines: PurchaseRequestCustomizeReportLines,
  pageSetup: {
    ...CustomizeReportDefaultPageSetup,
    format: "A4",
    width: CustomizeReportPaperSizes.A4.width,
    height: CustomizeReportPaperSizes.A4.height,
    headerHeight: 104,
    footerHeight: 92,
  },
  tableSetup: PurchaseRequestCustomizeReportTableSetup,
  marginSetup: { visible: true, top: 20, right: 28, bottom: 28, left: 28 },
};

const PurchaseOrderNavy = "#000080";
const PurchaseOrderEndOfReportOffset = 614;

const purchaseOrderField = (
  id: string,
  label: string,
  value: Omit<CustomizeReportField, "id" | "label" | "type" | "visible" | "binding" | "bold"> &
    Pick<CustomizeReportField, "type"> &
    Partial<Pick<CustomizeReportField, "visible" | "binding" | "bold">>,
): CustomizeReportField => ({
  id,
  label,
  binding: "",
  bold: false,
  visible: true,
  ...value,
  ...(value.atEndOfReport ? { y: value.y + PurchaseOrderEndOfReportOffset } : {}),
});

const purchaseOrderLine = (
  id: string,
  label: string,
  value: Omit<CustomizeReportLine, "id" | "label" | "visible"> & Partial<Pick<CustomizeReportLine, "visible">>,
): CustomizeReportLine => ({
  id,
  label,
  visible: true,
  ...value,
  ...(value.atEndOfReport ? { y: value.y + PurchaseOrderEndOfReportOffset } : {}),
});

export const PurchaseOrderCustomizeReportFields: CustomizeReportField[] = [
  purchaseOrderField("po-company-logo", "Company Logo", {
    binding: "logoImageUrl",
    type: "image",
    x: 49,
    y: 32,
    width: 115,
    height: 60,
    fontSize: 8,
    align: "center",
    repeatOnEveryPage: true,
  }),
  purchaseOrderField("po-company-name", "Company Name", {
    binding: "companyName",
    type: "text",
    x: 172,
    y: 26,
    width: 300,
    height: 20,
    fontSize: 13,
    color: "#8b0000",
    align: "left",
    bold: true,
    repeatOnEveryPage: true,
  }),
  purchaseOrderField("po-company-details", "Company Details", {
    binding: "companyAddress",
    type: "text",
    x: 172,
    y: 49,
    width: 300,
    height: 34,
    fontSize: 8,
    color: "#111827",
    align: "left",
    repeatOnEveryPage: true,
  }),
  purchaseOrderField("po-company-contact", "Company Contact and Website", {
    binding: "companyContactLine",
    type: "text",
    x: 172,
    y: 89,
    width: 300,
    height: 12,
    fontSize: 7,
    color: "#0000ff",
    align: "left",
    repeatOnEveryPage: true,
  }),
  purchaseOrderField("po-title", "Report Title", {
    binding: "reportTitle",
    type: "text",
    x: 487,
    y: 58,
    width: 279,
    height: 19,
    fontSize: 16,
    color: PurchaseOrderNavy,
    align: "center",
    bold: true,
    repeatOnEveryPage: true,
  }),
  purchaseOrderField("po-kind", "Purchase Type", {
    binding: "purchaseType",
    type: "text",
    x: 490,
    y: 79,
    width: 109,
    height: 12,
    fontSize: 8,
    align: "center",
    italic: true,
    repeatOnEveryPage: true,
  }),
  purchaseOrderField("po-number", "PO Number", {
    binding: "documentNo",
    type: "text",
    x: 603,
    y: 81,
    width: 159,
    height: 21,
    fontSize: 16,
    align: "center",
    bold: true,
    repeatOnEveryPage: true,
  }),
  purchaseOrderField("po-date-label", "PO Date Label", {
    value: "",
    type: "text",
    x: 490,
    y: 93,
    width: 109,
    height: 11,
    fontSize: 8,
    align: "center",
    visible: false,
    repeatOnEveryPage: true,
  }),
  purchaseOrderField("documentDate", "PO Date", {
    binding: "documentDate",
    type: "date",
    x: 490,
    y: 93,
    width: 109,
    height: 11,
    fontSize: 8,
    align: "center",
    repeatOnEveryPage: true,
    bold: true,
  }),
  purchaseOrderField("po-supplier-band", "Supplier Details", {
    value: "Supplier Details",
    type: "text",
    x: 52,
    y: 109,
    width: 430,
    height: 17,
    fontSize: 10,
    color: PurchaseOrderNavy,
    align: "left",
    bold: true,
  }),
  purchaseOrderField("po-amount-band", "Amount Details", {
    value: "Amount Details",
    type: "text",
    x: 490,
    y: 109,
    width: 272,
    height: 17,
    fontSize: 10,
    color: PurchaseOrderNavy,
    align: "left",
    bold: true,
  }),
  purchaseOrderField("po-supplier-labels", "Supplier Labels", {
    value: "Supplier :\nContact Person :\nContact No. :\nAddress :\n\nTIN :",
    type: "text",
    x: 54,
    y: 129,
    width: 116,
    height: 96,
    fontSize: 11,
    align: "left",
    lineHeight: 16,
  }),
  purchaseOrderField("po-supplier-values", "Supplier Values", {
    binding: "partyName",
    type: "text",
    x: 174,
    y: 129,
    width: 307,
    height: 16,
    fontSize: 11,
    align: "left",
  }),
  purchaseOrderField("po-supplier-contact", "Supplier Contact", {
    binding: "contactPerson",
    type: "text",
    x: 174,
    y: 145,
    width: 307,
    height: 16,
    fontSize: 11,
    align: "left",
  }),
  purchaseOrderField("po-supplier-phone", "Supplier Phone", {
    binding: "contactNo",
    type: "text",
    x: 174,
    y: 161,
    width: 307,
    height: 16,
    fontSize: 11,
    align: "left",
  }),
  purchaseOrderField("po-supplier-address", "Supplier Address", {
    binding: "address",
    type: "text",
    x: 174,
    y: 177,
    width: 307,
    height: 32,
    fontSize: 11,
    align: "left",
  }),
  purchaseOrderField("po-supplier-tin", "Supplier TIN", {
    binding: "vatRegTin",
    type: "text",
    x: 174,
    y: 209,
    width: 307,
    height: 14,
    fontSize: 11,
    align: "left",
  }),
  purchaseOrderField("po-amount-labels", "Amount Labels", {
    value: "Amount Ex-VAT :\nLess: Discount :\nNet Before VAT :\nAdd: VAT :\nTotal with VAT :",
    type: "text",
    x: 502,
    y: 129,
    width: 135,
    height: 75,
    fontSize: 11,
    align: "left",
    lineHeight: 15,
  }),
  purchaseOrderField("po-amount-ex-vat", "Amount Ex-VAT", {
    binding: "amountExVat",
    type: "text",
    x: 640,
    y: 129,
    width: 122,
    height: 15,
    fontSize: 11,
    align: "right",
  }),
  purchaseOrderField("po-discount", "Discount", {
    binding: "discountAmount",
    type: "text",
    x: 640,
    y: 144,
    width: 122,
    height: 15,
    fontSize: 11,
    align: "right",
  }),
  purchaseOrderField("po-net-before-vat", "Net Before VAT", {
    binding: "netBeforeVatAmount",
    type: "text",
    x: 640,
    y: 159,
    width: 122,
    height: 15,
    fontSize: 11,
    align: "right",
  }),
  purchaseOrderField("po-vat", "VAT", {
    binding: "totalVatAmount",
    type: "text",
    x: 640,
    y: 174,
    width: 122,
    height: 15,
    fontSize: 11,
    align: "right",
  }),
  purchaseOrderField("po-total", "Total with VAT", {
    binding: "totalAmount",
    type: "text",
    x: 640,
    y: 189,
    width: 122,
    height: 15,
    fontSize: 11,
    align: "right",
    bold: true,
  }),
  purchaseOrderField("po-currency", "Currency", {
    value: "Currency:",
    type: "text",
    x: 633,
    y: 210,
    width: 76,
    height: 13,
    fontSize: 10,
    align: "right",
    bold: true,
  }),
  purchaseOrderField("po-currency-code", "Currency Code", {
    binding: "currency",
    type: "text",
    x: 710,
    y: 210,
    width: 52,
    height: 13,
    fontSize: 10,
    align: "right",
    bold: true,
  }),
  purchaseOrderField("po-delivery-band", "Delivery Details", {
    value: "Kindly Deliver the Goods/Services to the following Details",
    type: "text",
    x: 53,
    y: 227,
    width: 709,
    height: 17,
    fontSize: 10,
    color: PurchaseOrderNavy,
    align: "left",
    bold: true,
  }),
  purchaseOrderField("po-delivery-labels", "Delivery Labels", {
    value: "Project Code :\nProject Name :\nAddress :\n\nDate of Delivery :",
    type: "text",
    x: 55,
    y: 247,
    width: 116,
    height: 76,
    fontSize: 11,
    align: "left",
    lineHeight: 15,
  }),
  purchaseOrderField("projectCode", "Project Code", {
    binding: "projectCode",
    type: "text",
    x: 175,
    y: 247,
    width: 306,
    height: 16,
    fontSize: 11,
    align: "left",
  }),
  purchaseOrderField("projectName", "Project Name", {
    binding: "projectName",
    type: "text",
    x: 175,
    y: 262,
    width: 306,
    height: 16,
    fontSize: 11,
    align: "left",
  }),
  purchaseOrderField("po-delivery-address", "Delivery Address", {
    binding: "address",
    type: "text",
    x: 175,
    y: 277,
    width: 306,
    height: 28,
    fontSize: 11,
    align: "left",
  }),
  purchaseOrderField("po-delivery-date", "Delivery Date", {
    binding: "deliveryDate",
    type: "text",
    x: 175,
    y: 307,
    width: 306,
    height: 14,
    fontSize: 11,
    align: "left",
  }),
  purchaseOrderField("po-delivery-contact-labels", "Delivery Contact Labels", {
    value: "Contact Person :\nContact No. :",
    type: "text",
    x: 493,
    y: 247,
    width: 111,
    height: 32,
    fontSize: 11,
    align: "left",
    lineHeight: 16,
  }),
  purchaseOrderField("po-delivery-contact", "Delivery Contact", {
    binding: "contactPerson",
    type: "text",
    x: 612,
    y: 247,
    width: 150,
    height: 16,
    fontSize: 11,
    align: "left",
  }),
  purchaseOrderField("po-delivery-phone", "Delivery Phone", {
    binding: "contactNo",
    type: "text",
    x: 612,
    y: 263,
    width: 150,
    height: 16,
    fontSize: 11,
    align: "left",
  }),
  purchaseOrderField("po-footer-total-label", "Footer Total Label", {
    value: "Total :",
    type: "text",
    x: 576,
    y: 0,
    width: 66,
    height: 20,
    fontSize: 12,
    align: "right",
    bold: true,
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-footer-currency", "Footer Currency", {
    binding: "currencySymbol",
    type: "text",
    x: 645,
    y: 0,
    width: 18,
    height: 20,
    fontSize: 12,
    align: "center",
    bold: true,
    visible: false,
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-footer-total", "Footer Total Amount", {
    binding: "totalAmountWithCurrency",
    type: "text",
    x: 645,
    y: 0,
    width: 117,
    height: 20,
    fontSize: 12,
    align: "right",
    bold: true,
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-remarks-label", "Remarks Label", {
    value: "REMARKS:",
    type: "text",
    x: 55,
    y: 21,
    width: 70,
    height: 73,
    fontSize: 12,
    align: "left",
    bold: true,
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-remarks-value", "Remarks", {
    binding: "purpose",
    type: "text",
    x: 137,
    y: 26,
    width: 343,
    height: 63,
    fontSize: 12,
    align: "left",
    bold: true,
    lineHeight: 16,
    verticalAlign: "top",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-company-invoice-label", "Supplier Invoice Instructions", {
    value: "PLEASE ISSUE O.R. / SALES INVOICE TO:",
    type: "text",
    x: 493,
    y: 26,
    width: 269,
    height: 9,
    fontSize: 7,
    align: "left",
    bold: true,
    verticalAlign: "top",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-company-invoice-name", "Invoice Company Name", {
    binding: "companyName",
    type: "text",
    x: 555,
    y: 35,
    width: 206,
    height: 9,
    fontSize: 7,
    align: "left",
    bold: true,
    verticalAlign: "top",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-company-invoice-name-label", "Invoice Company Name Label", {
    value: "Company Name:",
    type: "text",
    x: 493,
    y: 35,
    width: 62,
    height: 9,
    fontSize: 7,
    align: "left",
    bold: true,
    verticalAlign: "top",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-company-invoice-address", "Invoice Company Address", {
    binding: "companyAddress",
    type: "text",
    x: 530,
    y: 44,
    width: 231,
    height: 27,
    fontSize: 7,
    align: "left",
    lineHeight: 9,
    verticalAlign: "top",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-company-invoice-address-label", "Invoice Company Address Label", {
    value: "Address:",
    type: "text",
    x: 493,
    y: 44,
    width: 37,
    height: 9,
    fontSize: 7,
    align: "left",
    bold: true,
    verticalAlign: "top",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-company-invoice-tin", "Invoice Company TIN", {
    binding: "companyTin",
    type: "text",
    x: 513,
    y: 71,
    width: 248,
    height: 9,
    fontSize: 7,
    align: "left",
    bold: true,
    verticalAlign: "top",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-company-invoice-tin-label", "Invoice Company TIN Label", {
    value: "TIN:",
    type: "text",
    x: 493,
    y: 71,
    width: 20,
    height: 9,
    fontSize: 7,
    align: "left",
    bold: true,
    verticalAlign: "top",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-company-business-style", "Business Style", {
    value: "Business Style:",
    type: "text",
    x: 493,
    y: 80,
    width: 269,
    height: 9,
    fontSize: 7,
    align: "left",
    bold: true,
    verticalAlign: "top",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-signatory-name-1", "Prepared By Name", {
    binding: "preparedBy",
    type: "text",
    x: 54,
    y: 108,
    width: 146,
    height: 44,
    fontSize: 12,
    align: "center",
    verticalAlign: "bottom",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-signatory-name-2", "Verified By Name", {
    binding: "verifiedBy",
    type: "text",
    x: 210,
    y: 108,
    width: 152,
    height: 44,
    fontSize: 12,
    align: "center",
    verticalAlign: "bottom",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-signatory-name-3", "Recommended By Name", {
    binding: "recommendedBy",
    type: "text",
    x: 372,
    y: 108,
    width: 157,
    height: 44,
    fontSize: 12,
    align: "center",
    verticalAlign: "bottom",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-signatory-name-4", "Approved By Name", {
    binding: "approvedBy",
    type: "text",
    x: 539,
    y: 108,
    width: 222,
    height: 44,
    fontSize: 12,
    align: "center",
    verticalAlign: "bottom",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-signatory-role-2", "Verified By Role", {
    value: "",
    type: "text",
    x: 210,
    y: 153,
    width: 152,
    height: 20,
    fontSize: 12,
    align: "center",
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-signatory-role-3", "Recommended By Role", {
    value: "",
    type: "text",
    x: 372,
    y: 153,
    width: 157,
    height: 20,
    fontSize: 12,
    align: "center",
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-signatory-role-4", "Approved By Role", {
    value: "",
    type: "text",
    x: 539,
    y: 153,
    width: 222,
    height: 20,
    fontSize: 12,
    align: "center",
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-signatory-prepared-label", "Prepared By Label", {
    value: "Prepared By:",
    type: "text",
    x: 54,
    y: 175,
    width: 146,
    height: 20,
    fontSize: 12,
    align: "center",
    bold: true,
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-signatory-verified-label", "Verified and Recommended By Label", {
    value: "Verified and Recommended By:",
    type: "text",
    x: 210,
    y: 175,
    width: 319,
    height: 20,
    fontSize: 12,
    align: "center",
    bold: true,
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-signatory-approved-label", "Approved By Label", {
    value: "Approved By:",
    type: "text",
    x: 539,
    y: 175,
    width: 222,
    height: 20,
    fontSize: 12,
    align: "center",
    bold: true,
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-supplier-ack-title", "Supplier Conforme Heading", {
    value: "Authorized Representative Conforme(Supplier):",
    type: "text",
    x: 53,
    y: 212,
    width: 307,
    height: 18,
    fontSize: 12,
    align: "center",
    bold: true,
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-supplier-signature-title", "Supplier Signature Heading", {
    value: "Signature:",
    type: "text",
    x: 368,
    y: 212,
    width: 157,
    height: 18,
    fontSize: 12,
    align: "center",
    bold: true,
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-supplier-name-label", "Supplier Name Label", {
    value: "Name:",
    type: "text",
    x: 53,
    y: 232,
    width: 127,
    height: 18,
    fontSize: 12,
    align: "left",
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-supplier-position-label", "Supplier Position Label", {
    value: "Position:",
    type: "text",
    x: 53,
    y: 251,
    width: 127,
    height: 18,
    fontSize: 12,
    align: "left",
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-supplier-date-label", "Supplier Date Label", {
    value: "Date:",
    type: "text",
    x: 53,
    y: 271,
    width: 127,
    height: 18,
    fontSize: 12,
    align: "left",
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
  purchaseOrderField("po-supplier-acknowledgment", "Supplier Acknowledgment", {
    value: "By signing this Purchase Order, the Supplier acknowledges and agrees to the terms and conditions\nstated herein and attached at the back of this document.",
    type: "text",
    x: 53,
    y: 291,
    width: 472,
    height: 24,
    fontSize: 10,
    align: "center",
    lineHeight: 12,
    verticalAlign: "middle",
    atEndOfReport: true,
  }),
];

export function migratePurchaseOrderCustomizeReportFields(fields: CustomizeReportField[]): CustomizeReportField[] {
  const defaultFieldsById = new Map(PurchaseOrderCustomizeReportFields.map((field) => [field.id, field]));
  if (fields.some((field) => field.id.startsWith("po-standard-"))) {
    return fields.filter(
      (field) =>
        field.id !== "po-standard-footer-logo" &&
        field.id !== "po-company-logo" &&
        (field.binding !== "logoImageUrl" || field.id === "po-standard-logo"),
    );
  }
  if (!fields.some((field) => defaultFieldsById.has(field.id))) {
    return fields;
  }
  const legacyLabelValues: Record<string, string[]> = {
    "po-supplier-labels": ["Supplier :\nContact Person :\nContact No. :\nAddress :\nTIN :"],
    "po-delivery-labels": ["Project Code :\nProject Name :\nAddress :\nDate of Delivery :"],
    "po-supplier-ack-title": ["Supplier Acceptance", "Authorized Representative Conforme (Supplier):"],
    "po-company-invoice-label": ["Bill To"],
    "po-supplier-acknowledgment": ["Supplier acknowledgment"],
  };
  const legacyGeometry: Record<string, Array<Partial<Pick<CustomizeReportField, "x" | "y" | "width" | "height">>>> = {
    "po-company-name": [
      { x: 29, y: 28, width: 270, height: 22 },
      { x: 29, y: 28, width: 150, height: 22 },
    ],
    "po-company-details": [
      { x: 310, y: 26, width: 260, height: 46 },
      { x: 195, y: 26, width: 375, height: 46 },
    ],
    "po-company-contact": [
      { x: 310, y: 75, width: 260, height: 14 },
      { x: 195, y: 75, width: 375, height: 14 },
    ],
    "po-title": [{ x: 586, y: 28, width: 180, height: 22 }],
    "po-kind": [{ x: 586, y: 55, width: 112, height: 18 }],
    "po-number": [{ x: 700, y: 55, width: 66, height: 18 }],
    "po-date-label": [{ x: 586, y: 77, width: 112, height: 16 }],
    documentDate: [{ x: 700, y: 77, width: 66, height: 16 }],
  };
  const previousDefaultGeometry: Record<string, Pick<CustomizeReportField, "x" | "y" | "width" | "height">> = {
    "po-company-logo": { x: 29, y: 26, width: 150, height: 60 },
    "po-company-name": { x: 195, y: 26, width: 223, height: 18 },
    "po-company-details": { x: 195, y: 47, width: 223, height: 28 },
    "po-company-contact": { x: 195, y: 77, width: 223, height: 17 },
    "po-title": { x: 432, y: 25, width: 334, height: 24 },
    "po-kind": { x: 438, y: 54, width: 132, height: 15 },
    "po-number": { x: 570, y: 57, width: 196, height: 30 },
    "po-date-label": { x: 438, y: 73, width: 132, height: 14 },
    documentDate: { x: 438, y: 73, width: 132, height: 14 },
    "po-supplier-band": { x: 29, y: 111, width: 540, height: 18 },
    "po-amount-band": { x: 576, y: 111, width: 190, height: 18 },
    "po-supplier-labels": { x: 35, y: 129, width: 112, height: 96 },
    "po-supplier-values": { x: 153, y: 129, width: 405, height: 96 },
    "po-supplier-contact": { x: 153, y: 145, width: 405, height: 16 },
    "po-supplier-phone": { x: 153, y: 161, width: 405, height: 16 },
    "po-supplier-address": { x: 153, y: 177, width: 405, height: 32 },
    "po-supplier-tin": { x: 153, y: 209, width: 405, height: 16 },
    "po-amount-labels": { x: 584, y: 129, width: 105, height: 96 },
    "po-amount-ex-vat": { x: 690, y: 129, width: 70, height: 16 },
    "po-discount": { x: 690, y: 148, width: 70, height: 16 },
    "po-net-before-vat": { x: 690, y: 167, width: 70, height: 16 },
    "po-vat": { x: 690, y: 186, width: 70, height: 16 },
    "po-total": { x: 690, y: 205, width: 70, height: 16 },
    "po-currency": { x: 638, y: 229, width: 64, height: 16 },
    "po-currency-code": { x: 706, y: 229, width: 60, height: 16 },
    "po-delivery-band": { x: 29, y: 257, width: 737, height: 18 },
    "po-delivery-labels": { x: 35, y: 277, width: 112, height: 72 },
    projectCode: { x: 153, y: 277, width: 320, height: 16 },
    projectName: { x: 153, y: 293, width: 320, height: 16 },
    "po-delivery-address": { x: 153, y: 309, width: 320, height: 32 },
    "po-delivery-date": { x: 153, y: 341, width: 320, height: 16 },
    "po-delivery-contact-labels": { x: 480, y: 277, width: 112, height: 32 },
    "po-delivery-contact": { x: 596, y: 277, width: 165, height: 16 },
    "po-delivery-phone": { x: 596, y: 293, width: 165, height: 16 },
    "po-footer-total-label": { x: 625, y: 614, width: 75, height: 16 },
    "po-footer-currency": { x: 706, y: 614, width: 18, height: 16 },
    "po-footer-total": { x: 724, y: 614, width: 38, height: 16 },
    "po-remarks-label": { x: 36, y: 645, width: 78, height: 42 },
    "po-remarks-value": { x: 120, y: 643, width: 347, height: 45 },
    "po-company-invoice-label": { x: 478, y: 634, width: 281, height: 11 },
    "po-company-invoice-name": { x: 478, y: 645, width: 281, height: 10 },
    "po-company-invoice-address": { x: 478, y: 655, width: 281, height: 34 },
    "po-company-invoice-tin": { x: 478, y: 690, width: 281, height: 10 },
    "po-company-business-style": { x: 478, y: 700, width: 281, height: 10 },
    "po-signatory-name-1": { x: 35, y: 733, width: 153, height: 35 },
    "po-signatory-name-2": { x: 190, y: 733, width: 153, height: 35 },
    "po-signatory-name-3": { x: 345, y: 733, width: 159, height: 35 },
    "po-signatory-name-4": { x: 506, y: 733, width: 254, height: 35 },
    "po-signatory-role-2": { x: 190, y: 769, width: 153, height: 18 },
    "po-signatory-role-3": { x: 345, y: 769, width: 159, height: 18 },
    "po-signatory-role-4": { x: 506, y: 769, width: 254, height: 18 },
    "po-signatory-prepared-label": { x: 35, y: 790, width: 153, height: 17 },
    "po-signatory-verified-label": { x: 190, y: 790, width: 314, height: 17 },
    "po-signatory-approved-label": { x: 506, y: 790, width: 254, height: 17 },
    "po-supplier-ack-title": { x: 36, y: 816, width: 268, height: 18 },
    "po-supplier-signature-title": { x: 307, y: 816, width: 207, height: 18 },
    "po-supplier-name-label": { x: 34, y: 836, width: 135, height: 18 },
    "po-supplier-position-label": { x: 34, y: 856, width: 135, height: 18 },
    "po-supplier-date-label": { x: 34, y: 876, width: 135, height: 18 },
    "po-supplier-acknowledgment": { x: 36, y: 897, width: 478, height: 25 },
  };
  const previousFooterGeometry = {
    "po-footer-total-label": { x: 576, y: 614, width: 66, height: 16 },
    "po-footer-currency": { x: 645, y: 614, width: 18, height: 16 },
    "po-footer-total": { x: 666, y: 614, width: 96, height: 16 },
    "po-remarks-label": { x: 55, y: 644, width: 71, height: 42 },
    "po-remarks-value": { x: 136, y: 636, width: 344, height: 65 },
    "po-company-invoice-label": { x: 493, y: 634, width: 269, height: 10 },
    "po-company-invoice-name": { x: 493, y: 644, width: 269, height: 12 },
    "po-company-invoice-address": { x: 493, y: 656, width: 269, height: 26 },
    "po-company-invoice-tin": { x: 493, y: 682, width: 269, height: 10 },
    "po-company-business-style": { x: 493, y: 692, width: 269, height: 12 },
    "po-signatory-name-1": { x: 55, y: 736, width: 146, height: 28 },
    "po-signatory-name-2": { x: 207, y: 736, width: 155, height: 28 },
    "po-signatory-name-3": { x: 370, y: 736, width: 158, height: 28 },
    "po-signatory-name-4": { x: 536, y: 736, width: 226, height: 28 },
    "po-signatory-role-2": { x: 207, y: 765, width: 155, height: 19 },
    "po-signatory-role-3": { x: 370, y: 765, width: 158, height: 19 },
    "po-signatory-role-4": { x: 536, y: 765, width: 226, height: 19 },
    "po-signatory-prepared-label": { x: 55, y: 786, width: 146, height: 19 },
    "po-signatory-verified-label": { x: 207, y: 786, width: 326, height: 19 },
    "po-signatory-approved-label": { x: 536, y: 786, width: 226, height: 19 },
    "po-supplier-ack-title": { x: 53, y: 820, width: 308, height: 19 },
    "po-supplier-signature-title": { x: 367, y: 820, width: 158, height: 19 },
    "po-supplier-name-label": { x: 53, y: 840, width: 127, height: 18 },
    "po-supplier-position-label": { x: 53, y: 859, width: 127, height: 18 },
    "po-supplier-date-label": { x: 53, y: 878, width: 127, height: 18 },
    "po-supplier-acknowledgment": { x: 53, y: 899, width: 472, height: 24 },
  };
  for (const [id, geometry] of Object.entries(previousFooterGeometry)) {
    (legacyGeometry[id] ??= []).push(geometry);
  }
  for (const [id, geometry] of Object.entries(previousDefaultGeometry)) {
    (legacyGeometry[id] ??= []).push(geometry);
  }
  const migratedInvoiceFields = new Set<string>();
  const migratedFields = fields.map((field) => {
    const previousGeometries = legacyGeometry[field.id];
    const defaultField = defaultFieldsById.get(field.id);

    if (
      !previousGeometries ||
      !defaultField ||
      !previousGeometries.some((previousGeometry) =>
        Object.entries(previousGeometry).every(([key, value]) => field[key as keyof CustomizeReportField] === value),
      )
    ) {
      return field;
    }

    migratedInvoiceFields.add(field.id);
    return {
      ...field,
      x: defaultField.x,
      y: defaultField.y,
      width: defaultField.width,
      height: defaultField.height,
      fontSize: defaultField.fontSize,
      ...(field.id === "po-date-label" ? { value: "", visible: false } : {}),
      ...(field.id === "po-footer-currency" ? { visible: false } : {}),
      ...(field.id === "po-footer-total" && field.binding === "totalAmount" ? { binding: "totalAmountWithCurrency" } : {}),
      lineHeight: defaultField.lineHeight,
      verticalAlign: field.verticalAlign ?? defaultField.verticalAlign,
      bold: defaultField.bold,
      ...(field.value !== undefined && legacyLabelValues[field.id]?.includes(field.value) && defaultField.value !== undefined
        ? { value: defaultField.value }
        : {}),
      ...(field.id === "po-company-invoice-tin" && field.binding === "vatRegTin" ? { binding: "companyTin" } : {}),
    };
  });

  for (const id of ["po-company-invoice-name", "po-company-invoice-address", "po-company-invoice-tin"]) {
    const labelId = `${id}-label`;
    const labelField = defaultFieldsById.get(labelId);
    if (migratedInvoiceFields.has(id) && labelField && !migratedFields.some((field) => field.id === labelId)) {
      migratedFields.push({ ...labelField });
    }
  }

  if (migratedFields.some((field) => field.id === "po-company-logo")) {
    return migratedFields;
  }

  const logoField = defaultFieldsById.get("po-company-logo");
  return logoField ? [{ ...logoField }, ...migratedFields] : migratedFields;
}

export const PurchaseOrderCustomizeReportLines: CustomizeReportLine[] = [
  purchaseOrderLine("po-header-box", "Header Box", {
    x: 487,
    y: 75,
    length: 279,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    repeatOnEveryPage: true,
  }),
  purchaseOrderLine("po-header-left", "Header Left", {
    x: 487,
    y: 75,
    length: 29,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    repeatOnEveryPage: true,
  }),
  purchaseOrderLine("po-header-right", "Header Right", {
    x: 766,
    y: 75,
    length: 29,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    repeatOnEveryPage: true,
  }),
  purchaseOrderLine("po-header-bottom", "Header Bottom", {
    x: 487,
    y: 104,
    length: 279,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    repeatOnEveryPage: true,
  }),
  purchaseOrderLine("po-header-title-divider", "Header Title Divider", {
    x: 487,
    y: 75,
    length: 279,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    repeatOnEveryPage: true,
    visible: false,
  }),
  purchaseOrderLine("po-header-number-divider", "Header Number Divider", {
    x: 602,
    y: 75,
    length: 29,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    repeatOnEveryPage: true,
  }),
  purchaseOrderLine("po-header-date-divider", "Header Date Divider", {
    x: 487,
    y: 92,
    length: 115,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    repeatOnEveryPage: true,
  }),
  purchaseOrderLine("po-supplier-box", "Supplier and Amount Top", {
    x: 49,
    y: 104,
    length: 717,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  purchaseOrderLine("po-supplier-left", "Supplier and Amount Left", {
    x: 49,
    y: 104,
    length: 119,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
  }),
  purchaseOrderLine("po-supplier-right", "Supplier and Amount Right", {
    x: 766,
    y: 104,
    length: 119,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
  }),
  purchaseOrderLine("po-supplier-box-bottom", "Supplier Box Bottom", {
    x: 49,
    y: 223,
    length: 717,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  purchaseOrderLine("po-amount-divider", "Amount Divider", {
    x: 487,
    y: 104,
    length: 119,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
  }),
  purchaseOrderLine("po-delivery-box", "Delivery Box Top", {
    x: 49,
    y: 223,
    length: 717,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  purchaseOrderLine("po-delivery-title-divider", "Delivery Heading Divider", {
    x: 49,
    y: 243,
    length: 717,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  purchaseOrderLine("po-delivery-box-bottom", "Delivery Box Bottom", {
    x: 49,
    y: 323,
    length: 717,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  purchaseOrderLine("po-delivery-left", "Delivery Box Left", {
    x: 49,
    y: 223,
    length: 100,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
  }),
  purchaseOrderLine("po-delivery-right", "Delivery Box Right", {
    x: 766,
    y: 223,
    length: 100,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
  }),
  purchaseOrderLine("po-delivery-divider", "Delivery Divider", {
    x: 487,
    y: 243,
    length: 80,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
  }),
  purchaseOrderLine("po-footer-total-rule", "Footer Total Rule", {
    x: 49,
    y: 20,
    length: 717,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    visible: false,
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-remarks-top", "Remarks Top", {
    x: 49,
    y: 20,
    length: 717,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-remarks-bottom", "Remarks Bottom", {
    x: 49,
    y: 95,
    length: 717,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-remarks-left", "Remarks Left", {
    x: 49,
    y: 20,
    length: 75,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-remarks-label-divider", "Remarks Divider", {
    x: 131,
    y: 20,
    length: 75,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-remarks-company-divider", "Remarks Company Divider", {
    x: 487,
    y: 20,
    length: 75,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-remarks-right", "Remarks Right", {
    x: 766,
    y: 20,
    length: 75,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-approval-top", "Approval Top", {
    x: 49,
    y: 107,
    length: 717,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-approval-name-bottom", "Approval Name Bottom", {
    x: 49,
    y: 153,
    length: 717,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-approval-role-bottom", "Approval Role Bottom", {
    x: 49,
    y: 174,
    length: 717,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-approval-bottom", "Approval Bottom", {
    x: 49,
    y: 196,
    length: 717,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-approval-left", "Approval Left", {
    x: 49,
    y: 107,
    length: 89,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-approval-divider-1", "Approval Divider One", {
    x: 205,
    y: 107,
    length: 89,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-approval-divider-2", "Approval Divider Two", {
    x: 367,
    y: 107,
    length: 67,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-approval-divider-3", "Approval Divider Three", {
    x: 534,
    y: 107,
    length: 89,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-approval-right", "Approval Right", {
    x: 766,
    y: 107,
    length: 89,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-supplier-table-top", "Supplier Acknowledgment Top", {
    x: 49,
    y: 211,
    length: 480,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-supplier-table-header-bottom", "Supplier Acknowledgment Header Divider", {
    x: 49,
    y: 231,
    length: 480,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-supplier-row-one", "Supplier Name Row", {
    x: 49,
    y: 250,
    length: 480,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-supplier-row-two", "Supplier Position Row", {
    x: 49,
    y: 270,
    length: 480,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-supplier-row-three", "Supplier Date Row", {
    x: 49,
    y: 289,
    length: 480,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-supplier-table-bottom", "Supplier Acknowledgment Bottom", {
    x: 49,
    y: 316,
    length: 480,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-supplier-table-left", "Supplier Acknowledgment Left", {
    x: 49,
    y: 211,
    length: 105,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-supplier-table-divider", "Supplier Signature Divider", {
    x: 364,
    y: 211,
    length: 78,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-supplier-table-right", "Supplier Acknowledgment Right", {
    x: 529,
    y: 211,
    length: 105,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    atEndOfReport: true,
  }),
  purchaseOrderLine("po-vat-rule", "VAT Amount Rule", {
    x: 664,
    y: 188,
    length: 98,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  purchaseOrderLine("po-total-rule", "Total Amount Rule", {
    x: 664,
    y: 205,
    length: 98,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
  }),
  purchaseOrderLine("po-supplier-name-divider", "Supplier Name Divider", {
    x: 185,
    y: 231,
    length: 58,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    atEndOfReport: true,
  }),
];

export function migratePurchaseOrderCustomizeReportLines(
  lines: CustomizeReportLine[],
  isStandardDocument = false,
): CustomizeReportLine[] {
  const defaultLinesById = new Map(PurchaseOrderCustomizeReportLines.map((line) => [line.id, line]));
  const injectedLegacyLineIds = new Set([
    "po-header-title-divider",
    "po-header-number-divider",
    "po-header-date-divider",
    "po-vat-rule",
    "po-total-rule",
    "po-supplier-name-divider",
  ]);
  if (isStandardDocument || lines.some((line) => line.id.startsWith("po-standard-"))) {
    return lines.filter((line) => !injectedLegacyLineIds.has(line.id));
  }
  if (!lines.some((line) => defaultLinesById.has(line.id))) {
    return lines;
  }
  const legacyGeometry: Record<string, Array<Partial<Pick<CustomizeReportLine, "x" | "y" | "length" | "thickness">>>> = {
    "po-header-box": [{ x: 576, y: 22, length: 190, thickness: 1 }],
    "po-header-left": [{ x: 576, y: 22, length: 71, thickness: 1 }],
    "po-header-bottom": [{ x: 576, y: 93, length: 190, thickness: 1 }],
  };
  const previousDefaultGeometry: Record<string, Pick<CustomizeReportLine, "x" | "y" | "length" | "thickness">> = {
    "po-header-box": { x: 432, y: 22, length: 334, thickness: 1 },
    "po-header-left": { x: 432, y: 22, length: 71, thickness: 1 },
    "po-header-right": { x: 766, y: 22, length: 71, thickness: 1 },
    "po-header-bottom": { x: 432, y: 93, length: 334, thickness: 1 },
    "po-header-title-divider": { x: 432, y: 52, length: 334, thickness: 1 },
    "po-header-number-divider": { x: 570, y: 52, length: 41, thickness: 1 },
    "po-header-date-divider": { x: 432, y: 72, length: 138, thickness: 1 },
    "po-supplier-box": { x: 29, y: 105, length: 737, thickness: 1 },
    "po-supplier-left": { x: 29, y: 105, length: 120, thickness: 1 },
    "po-supplier-right": { x: 766, y: 105, length: 120, thickness: 1 },
    "po-supplier-box-bottom": { x: 29, y: 225, length: 737, thickness: 1 },
    "po-amount-divider": { x: 576, y: 105, length: 120, thickness: 1 },
    "po-delivery-box": { x: 29, y: 253, length: 737, thickness: 1 },
    "po-delivery-title-divider": { x: 29, y: 277, length: 737, thickness: 1 },
    "po-delivery-box-bottom": { x: 29, y: 361, length: 737, thickness: 1 },
    "po-delivery-left": { x: 29, y: 253, length: 108, thickness: 1 },
    "po-delivery-right": { x: 766, y: 253, length: 108, thickness: 1 },
    "po-delivery-divider": { x: 475, y: 277, length: 84, thickness: 1 },
    "po-footer-total-rule": { x: 29, y: 630, length: 737, thickness: 1 },
    "po-remarks-top": { x: 29, y: 631, length: 737, thickness: 1 },
    "po-remarks-bottom": { x: 29, y: 722, length: 737, thickness: 1 },
    "po-remarks-left": { x: 29, y: 631, length: 91, thickness: 1 },
    "po-remarks-label-divider": { x: 112, y: 631, length: 91, thickness: 1 },
    "po-remarks-company-divider": { x: 473, y: 631, length: 91, thickness: 1 },
    "po-remarks-right": { x: 766, y: 631, length: 91, thickness: 1 },
    "po-approval-top": { x: 29, y: 733, length: 737, thickness: 1 },
    "po-approval-name-bottom": { x: 29, y: 769, length: 737, thickness: 1 },
    "po-approval-role-bottom": { x: 29, y: 788, length: 737, thickness: 1 },
    "po-approval-bottom": { x: 29, y: 807, length: 737, thickness: 1 },
    "po-approval-left": { x: 29, y: 733, length: 75, thickness: 1 },
    "po-approval-divider-1": { x: 188, y: 733, length: 75, thickness: 1 },
    "po-approval-divider-2": { x: 343, y: 733, length: 75, thickness: 1 },
    "po-approval-divider-3": { x: 504, y: 733, length: 75, thickness: 1 },
    "po-approval-right": { x: 766, y: 733, length: 75, thickness: 1 },
    "po-supplier-table-top": { x: 29, y: 815, length: 487, thickness: 1 },
    "po-supplier-table-header-bottom": { x: 29, y: 835, length: 487, thickness: 1 },
    "po-supplier-row-one": { x: 29, y: 855, length: 487, thickness: 1 },
    "po-supplier-row-two": { x: 29, y: 875, length: 487, thickness: 1 },
    "po-supplier-row-three": { x: 29, y: 895, length: 487, thickness: 1 },
    "po-supplier-table-bottom": { x: 29, y: 923, length: 487, thickness: 1 },
    "po-supplier-table-left": { x: 29, y: 815, length: 108, thickness: 1 },
    "po-supplier-table-divider": { x: 304, y: 815, length: 60, thickness: 1 },
    "po-supplier-table-right": { x: 516, y: 815, length: 108, thickness: 1 },
  };
  const previousFooterGeometry = {
    "po-footer-total-rule": { x: 49, y: 630, length: 717, thickness: 1 },
    "po-remarks-top": { x: 49, y: 631, length: 717, thickness: 1 },
    "po-remarks-bottom": { x: 49, y: 706, length: 717, thickness: 1 },
    "po-remarks-left": { x: 49, y: 631, length: 75, thickness: 1 },
    "po-remarks-label-divider": { x: 131, y: 631, length: 75, thickness: 1 },
    "po-remarks-company-divider": { x: 487, y: 631, length: 75, thickness: 1 },
    "po-remarks-right": { x: 766, y: 631, length: 75, thickness: 1 },
    "po-approval-top": { x: 49, y: 718, length: 717, thickness: 1 },
    "po-approval-name-bottom": { x: 49, y: 764, length: 717, thickness: 1 },
    "po-approval-role-bottom": { x: 49, y: 785, length: 717, thickness: 1 },
    "po-approval-bottom": { x: 49, y: 807, length: 717, thickness: 1 },
    "po-approval-left": { x: 49, y: 718, length: 89, thickness: 1 },
    "po-approval-divider-1": { x: 205, y: 718, length: 89, thickness: 1 },
    "po-approval-divider-2": { x: 367, y: 718, length: 67, thickness: 1 },
    "po-approval-divider-3": { x: 534, y: 718, length: 89, thickness: 1 },
    "po-approval-right": { x: 766, y: 718, length: 89, thickness: 1 },
    "po-supplier-table-top": { x: 49, y: 819, length: 480, thickness: 1 },
    "po-supplier-table-header-bottom": { x: 49, y: 839, length: 480, thickness: 1 },
    "po-supplier-row-one": { x: 49, y: 858, length: 480, thickness: 1 },
    "po-supplier-row-two": { x: 49, y: 877, length: 480, thickness: 1 },
    "po-supplier-row-three": { x: 49, y: 897, length: 480, thickness: 1 },
    "po-supplier-table-bottom": { x: 49, y: 923, length: 480, thickness: 1 },
    "po-supplier-table-left": { x: 49, y: 819, length: 104, thickness: 1 },
    "po-supplier-table-divider": { x: 364, y: 819, length: 58, thickness: 1 },
    "po-supplier-table-right": { x: 529, y: 819, length: 104, thickness: 1 },
    "po-supplier-name-divider": { x: 185, y: 839, length: 38, thickness: 1 },
  };
  for (const [id, geometry] of Object.entries(previousFooterGeometry)) {
    (legacyGeometry[id] ??= []).push(geometry);
  }
  for (const [id, geometry] of Object.entries(previousDefaultGeometry)) {
    (legacyGeometry[id] ??= []).push(geometry);
  }
  const migratedLines = lines.map((line) => {
    const previousGeometries = legacyGeometry[line.id];
    const defaultLine = defaultLinesById.get(line.id);

    if (
      !previousGeometries ||
      !defaultLine ||
      !previousGeometries.some((previousGeometry) =>
        Object.entries(previousGeometry).every(([key, value]) => line[key as keyof CustomizeReportLine] === value),
      )
    ) {
      return line;
    }

    return {
      ...line,
      x: defaultLine.x,
      y: defaultLine.y,
      length: defaultLine.length,
      thickness: defaultLine.thickness,
      ...(line.id === "po-header-title-divider" ? { visible: false } : {}),
      ...(line.id === "po-footer-total-rule" ? { visible: false } : {}),
    };
  });
  const existingLineIds = new Set(migratedLines.map((line) => line.id));
  const missingHeaderLines = PurchaseOrderCustomizeReportLines.filter(
    (line) => injectedLegacyLineIds.has(line.id) && !existingLineIds.has(line.id),
  );

  return [...migratedLines, ...missingHeaderLines.map((line) => ({ ...line }))];
}

export const PurchaseOrderCustomizeReportTableSetup: CustomizeReportTableSetup = {
  x: 49,
  y: 323,
  width: 717,
  fontSize: 11,
  headerAlign: "center",
  headerBottomBorder: true,
  cellPadding: 3,
  verticalAlign: "top",
  fontFamily: "Arial, Helvetica, sans-serif",
  color: "#111827",
  headerBackgroundColor: "#ffffff",
  headerColor: "#111827",
  borderColor: "#111827",
  bold: false,
  previewRows: 13,
  rowHeight: 20,
  showBorders: true,
  showHeader: true,
  borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: false, insideVertical: true },
  columns: [
    { key: "lineNo", label: "Item No.", width: 59, visible: true, align: "center" },
    { key: "prNo", label: "PRS No.", width: 76, visible: true, align: "center" },
    { key: "description", label: "Particulars", width: 282, visible: true, align: "left" },
    { key: "uom", label: "UOM", width: 49, visible: true, align: "center" },
    { key: "qty", label: "QTY", width: 54, visible: true, align: "right" },
    { key: "unitCost", label: "Unit Price", width: 100, visible: true, align: "right" },
    { key: "grossAmount", label: "Total Ex VAT", width: 97, visible: true, align: "right" },
  ],
};

export const PurchaseOrderCustomizeReportLayout: CustomizeReportLayout = {
  fields: PurchaseOrderCustomizeReportFields,
  lines: PurchaseOrderCustomizeReportLines,
  pageSetup: {
    ...CustomizeReportDefaultPageSetup,
    format: "Letter",
    width: CustomizeReportPaperSizes.Letter.width,
    height: CustomizeReportPaperSizes.Letter.height,
    headerHeight: 104,
    footerHeight: 96,
  },
  tableSetup: PurchaseOrderCustomizeReportTableSetup,
  marginSetup: { visible: true, top: 20, right: 28, bottom: 28, left: 28 },
};

export function getDefaultCustomizeReportLayout(reportId?: string | null): CustomizeReportLayout {
	if (reportId && ReceiptCustomizeReportModuleIds.includes(reportId as (typeof ReceiptCustomizeReportModuleIds)[number])) {
		return ReceiptCustomizeReportLayout;
	}
	if (reportId === "cash-disbursement-cash-voucher") {
		return getCashVoucherCustomizeReportLayout();
	}
	if (reportId === "cash-disbursement-petty-cash-voucher") {
		return getPettyCashVoucherCustomizeReportLayout();
	}
	if (reportId === "cash-disbursement-petty-cash-replenishment") {
		return getPettyCashReplenishmentCustomizeReportLayout();
	}
	if (reportId === "cash-disbursement-revolving-fund") {
		return getRevolvingFundCustomizeReportLayout();
	}
	if (reportId === "cash-disbursement-revolving-fund-replenishment") {
		return getRevolvingFundReplenishmentCustomizeReportLayout();
	}
	if (reportId === "cash-disbursement-cash-advance") {
		return getCashAdvanceCustomizeReportLayout();
	}
	if (reportId === "cash-disbursement-request-for-payment") {
		return getRequestForPaymentCustomizeReportLayout();
	}
	if (reportId === "cash-disbursement-advances-to-suppliers") {
		return getAdvancesToSuppliersCustomizeReportLayout();
	}

  if (reportId === PurchaseRequestReportId) {
    return PurchaseRequestCustomizeReportLayout;
  }

  if (reportId === "purchasing-purchase-order") {
    return PurchaseOrderStandardDocumentPreset;
  }

  if (reportId === "accounts-payable-accounts-payable-voucher") {
    return AccountsPayableVoucherStandardDocumentPreset;
  }

  return {
    fields: CustomizeReportFields,
    lines: CustomizeReportLines,
    pageSetup: CustomizeReportDefaultPageSetup,
  };
}

function getCashVoucherCustomizeReportLayout(): CustomizeReportLayout {
	return {
		fields: CustomizeReportFields.map((field) => ({ ...field })),
		lines: CustomizeReportLines.map((line) => ({ ...line })),
		pageSetup: { ...CustomizeReportDefaultPageSetup },
	};
}

const PettyCashVoucherInfoBackground: CustomizeReportLine = {
	id: "voucher-info-background",
	label: "Voucher Info Background",
	x: 540,
	y: 119,
	length: 248,
	thickness: 57,
	orientation: "horizontal",
	color: "#e8f6fc",
	visible: true,
	zIndex: 0,
};

export function normalizePettyCashVoucherLayout(layout: CustomizeReportLayout, renamePartyName = true): CustomizeReportLayout {
	const headerDefaults = getPettyCashVoucherCustomizeReportLayout().fields.filter((field) =>
		field.id === "companyEmail" || field.id === "companyWebsite",
	);
	const hasOldSpacing = layout.fields.some((field) => field.id === "amount-words-label" && field.y === 487)
		&& layout.lines.some((line) => line.id === "signature-top" && line.y === 616);
	const spacedFields = hasOldSpacing
		? layout.fields.map((field) => ({ ...field, y: field.y - (field.y >= 626 ? 40 : field.y >= 487 ? 20 : 0) }))
		: layout.fields;
	const hasUncompressedPreviewGap = (layout.tableSetup?.previewRows === 1 || layout.tableSetup?.previewRows === 2)
		&& spacedFields.some((field) => field.id === "amount-words-label" && field.y === 467);
	const notesFontSize = spacedFields.find((field) => field.id === "notes")?.fontSize ?? 7;
	const fields = spacedFields.map((field) => {
		if (renamePartyName && (field.id === "payee-name-label" || field.id === "partyName")) {
			return {
				...field,
				...(field.label === "Name" ? { label: "Party/Requestor Name" } : {}),
				...(field.id === "payee-name-label" && field.value === "Name" ? { value: "Party/Requestor Name" } : {}),
			};
		}
		if (hasUncompressedPreviewGap && field.y >= 467) return { ...field, y: field.y - 30 };
		if (field.id === "payee-heading" && field.x === 32 && (field.y === 207 || field.y === 209)) {
			return { ...field, y: 209, width: 340, align: "left" as const };
		}
		if (field.id === "fund-heading" && field.x === 394 && (field.y === 207 || field.y === 209)) {
			return { ...field, y: 209, width: 360, align: "left" as const };
		}
		if ((field.id === "notes-heading" || field.id === "notes") && field.x === 38) {
			return { ...field, x: 32 };
		}
		if (field.id === "generated-at" && field.x === 520 && field.y === 762) {
			return { ...field, y: 757, fontSize: notesFontSize };
		}
		if (field.id === "generated-from" || field.id === "generated-at") {
			return { ...field, fontSize: notesFontSize };
		}
		return field;
	});
	if (renamePartyName) {
		for (const headerField of headerDefaults) {
			if (!fields.some((field) => field.id === headerField.id)) fields.push(headerField);
		}
	}
	const spacedLines = hasOldSpacing
		? layout.lines.map((line) => ({ ...line, y: line.y - (line.y >= 616 ? 40 : line.y >= 480 ? 20 : 0) }))
		: layout.lines;
	const lines = spacedLines
		.filter((line) => !line.id.startsWith("notes-box-"))
		.map((line) => {
			if (renamePartyName && line.id === "company-divider" && line.y === 104) return { ...line, y: 117 };
			return hasUncompressedPreviewGap && line.y >= 460 ? { ...line, y: line.y - 30 } : line;
		});
	return {
		...layout,
		fields,
		lines: lines.some((line) => line.id === PettyCashVoucherInfoBackground.id)
			|| !lines.some((line) => line.id === "voucher-info-top")
			? lines
			: [{ ...PettyCashVoucherInfoBackground }, ...lines],
		tableSetup: layout.tableSetup
			? {
				...layout.tableSetup,
				...(layout.tableSetup.previewRows === 2 ? { previewRows: 1 } : {}),
				...(layout.tableSetup.rowHeight === 30 ? { rowHeight: 27 } : {}),
			}
			: layout.tableSetup,
	};
}

function getPettyCashVoucherCustomizeReportLayout(): CustomizeReportLayout {
	const pageSetup = { ...CustomizeReportDefaultPageSetup };
	const width = pageSetup.width;
	const blue = "#57c4e5";
	const paleBlue = "#e8f6fc";
	const borderBlue = "#b8e8f7";
	const field = (
		id: string, label: string, binding: string, x: number, y: number, fieldWidth: number,
		fontSize = 9, align: CustomizeReportField["align"] = "left", bold = false, value?: string,
	): CustomizeReportField => ({
		id, label, binding, type: "text", x, y, width: fieldWidth, height: 20,
		fontSize, align, bold, visible: true, color: "#17243b", ...(value !== undefined ? { value } : {}),
	});
	const label = (id: string, text: string, x: number, y: number, fieldWidth: number, fontSize = 8) =>
		field(id, text, "", x, y, fieldWidth, fontSize, "left", true, text);
	const bound = (id: string, text: string, binding: string, x: number, y: number, fieldWidth: number, fontSize = 8, bold = false, align: CustomizeReportField["align"] = "left") =>
		field(id, text, binding, x, y, fieldWidth, fontSize, align, bold);
	const line = (id: string, x: number, y: number, length: number, orientation: "horizontal" | "vertical", color = borderBlue, thickness = 1): CustomizeReportLine => ({
		id, label: id.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" "), x, y, length, orientation, color, thickness, visible: true,
	});
	const border = (id: string, x: number, y: number, boxWidth: number, boxHeight: number): CustomizeReportLine[] => [
		line(`${id}-top`, x, y, boxWidth, "horizontal"),
		line(`${id}-bottom`, x, y + boxHeight, boxWidth, "horizontal"),
		line(`${id}-left`, x, y, boxHeight, "vertical"),
		line(`${id}-right`, x + boxWidth, y, boxHeight, "vertical"),
	];
	const fields: CustomizeReportField[] = [
		{ id: "companyLogo", label: "Company Logo", binding: "companyLogo", type: "image", x: 30, y: 24, width: 90, height: 58, fontSize: 9, align: "left", bold: false, visible: true },
		field("companyName", "Company Name", "companyName", 135, 23, width - 270, 14, "center", true),
		field("companyAddress", "Company Address", "companyAddress", 135, 42, width - 270, 8, "center"),
		field("vatRegTin", "VAT REG TIN", "vatRegTin", 135, 57, width - 270, 8, "center"),
		field("telephoneNo", "Telephone No", "telephoneNo", 135, 72, width - 270, 8, "center"),
		field("companyEmail", "Email", "companyEmail", 135, 86, width - 270, 8, "center"),
		field("companyWebsite", "Website", "companyWebsite", 135, 99, width - 270, 8, "center"),
		field("reportTitle", "Report Title", "reportTitle", 30, 125, 420, 21, "left", true),
		{ ...label("pcv-no-label", "PCV No.", 548, 123, 42), height: 16 }, { ...bound("documentNo", "PCV No.", "documentNo", 594, 123, 188, 9, true), height: 16 },
		{ ...label("pcv-date-label", "PCV Date", 548, 141, 42), height: 16 }, { ...bound("documentDate", "PCV Date", "documentDate", 594, 141, 188, 9), height: 16 },
		{ ...label("status-label", "Status", 548, 159, 42), height: 16 }, { ...bound("status", "Status", "status", 594, 159, 188, 9), height: 16 },
		label("payee-heading", "PAYEE / CLAIMANT INFORMATION", 32, 209, 340, 9),
		label("payee-name-label", "Party/Requestor Name", 38, 232, 108), bound("partyName", "Party/Requestor Name", "partyName", 153, 232, 197),
		label("responsibility-label", "Responsibility Center", 38, 254, 108), bound("responsibilityCenter", "Responsibility Center", "responsibilityCenter", 153, 254, 197),
		label("project-label", "Project", 38, 276, 108), bound("projectName", "Project", "projectName", 153, 276, 197),
		label("remarks-label", "Remarks", 38, 298, 108), bound("remarks", "Remarks", "remarks", 153, 298, 197),
		label("fund-heading", "PETTY CASH FUND INFORMATION", 394, 209, 360, 9),
		label("fund-label", "Petty Cash Fund", 400, 232, 116), bound("pettyCashFund", "Petty Cash Fund", "pettyCashFund", 520, 232, 250),
		label("currency-label", "Currency", 400, 254, 116), bound("currency", "Currency", "currency", 520, 254, 250),
		label("exchange-label", "Exchange Rate", 400, 276, 116), bound("exchangeRate", "Exchange Rate", "exchangeRate", 520, 276, 250),
		label("amount-words-label", "Amount in Words:", 32, 437, 350, 9), bound("amountInWords", "Amount in Words", "amountInWords", 32, 454, 365, 9),
		label("gross-label", "Gross Amount", 508, 437, 150), bound("totalGrossAmount", "Gross Amount", "totalGrossAmount", 658, 437, 120, 9, false, "right"),
		label("less-vat-label", "Less: VAT Amount", 508, 460, 150), bound("totalVatAmount", "VAT Amount", "totalVatAmount", 658, 460, 120, 9, false, "right"),
		label("less-ewt-label", "Less: EWT Amount", 508, 483, 150), bound("totalEwtAmount", "EWT Amount", "totalEwtAmount", 658, 483, 120, 9, false, "right"),
		label("net-amount-label", "Net Amount", 508, 506, 150, 10), bound("totalNetAmount", "Net Amount", "totalNetAmount", 658, 506, 120, 10, true, "right"),
		label("prepared-label", "Prepared by:", 40, 556, 220, 8), bound("preparedBy", "Prepared by", "preparedBy", 40, 611, 220, 8),
		label("checked-label", "Checked by:", 293, 556, 220, 8), bound("verifiedBy", "Checked by", "verifiedBy", 293, 611, 220, 8),
		label("approved-label", "Approved by:", 546, 556, 220, 8), bound("approvedBy", "Approved by", "approvedBy", 546, 611, 220, 8),
		label("notes-heading", "Notes:", 32, 692, 450, 8),
		{
			...field("notes", "Notes", "", 32, 708, 455, 7, "left", false,
				"1. Original receipts must be attached to this voucher.\n2. Claims are subject to company policies and approval.\n3. This is a system generated document. No signature is required if electronically approved."),
			height: 42,
		},
		field("generated-from", "Generated From", "", 520, 717, 268, 7, "right", false, "Generated from Gr8Books Neo"),
		bound("generated-at", "Generated At", "generatedAt", 520, 727, 268, 7, false, "right"),
	];
	const columns: CustomizeReportTableSetup["columns"] = [
		{ key: "lineNo", label: "#", width: 24, visible: true, align: "center", headerAlign: "center" },
		{ key: "date", label: "Date", width: 48, visible: true, align: "center", headerAlign: "center" },
		{ key: "supplierName", label: "Supplier/Payee Name", width: 86, visible: true, align: "left", headerAlign: "center" },
		{ key: "account", label: "Account", width: 58, visible: false, align: "left", headerAlign: "center" },
		{ key: "particulars", label: "Particulars", width: 72, visible: true, align: "left", headerAlign: "center" },
		{ key: "grossAmount", label: "Gross Amount", width: 60, visible: true, align: "right", headerAlign: "center" },
		{ key: "vatType", label: "VAT Type", width: 44, visible: true, align: "center", headerAlign: "center" },
		{ key: "vatRate", label: "VAT Rate", width: 38, visible: true, align: "right", headerAlign: "center" },
		{ key: "vatAmount", label: "VAT Amount", width: 55, visible: true, align: "right", headerAlign: "center" },
		{ key: "ewtCode", label: "EWT Code", width: 48, visible: true, align: "center", headerAlign: "center" },
		{ key: "ewtRate", label: "EWT Rate", width: 38, visible: true, align: "right", headerAlign: "center" },
		{ key: "ewtAmount", label: "EWT Amount", width: 55, visible: true, align: "right", headerAlign: "center" },
		{ key: "netAmount", label: "Net of VAT", width: 60, visible: true, align: "right", headerAlign: "center" },
		{ key: "costCenter", label: "Cost Center", width: 70, visible: false, align: "left", headerAlign: "center" },
	];
	return {
		fields,
		lines: [
			line("company-divider", 30, 117, width - 60, "horizontal", "#64748b"),
			line("report-title-underline", 30, 154, 414, "horizontal", blue, 2),
			{ ...PettyCashVoucherInfoBackground },
			line("voucher-info-top", 540, 119, 248, "horizontal"),
			line("voucher-info-bottom", 540, 176, 248, "horizontal"),
			line("voucher-info-left", 540, 119, 58, "vertical"),
			line("voucher-info-right", 788, 119, 58, "vertical"),
			...border("claimant-card", 30, 204, 350, 110),
			{ ...line("claimant-card-header-fill", 30, 204, 350, "horizontal", paleBlue, 22), zIndex: 0 },
			...border("claimant-card-header", 30, 204, 350, 22).map((headerLine) => ({ ...headerLine, zIndex: 2 })),
			...border("fund-card", 392, 204, 396, 88),
			{ ...line("fund-card-header-fill", 392, 204, 396, "horizontal", paleBlue, 22), zIndex: 0 },
			...border("fund-card-header", 392, 204, 396, 22).map((headerLine) => ({ ...headerLine, zIndex: 2 })),
			line("claimant-row-1", 30, 248, 350, "horizontal"), line("claimant-row-2", 30, 270, 350, "horizontal"),
			line("claimant-row-3", 30, 292, 350, "horizontal"), line("claimant-label-divider", 148, 226, 88, "vertical"),
			line("fund-row-1", 392, 248, 396, "horizontal"), line("fund-row-2", 392, 270, 396, "horizontal"),
			line("fund-label-divider", 514, 226, 66, "vertical"),
			...border("summary-box", 502, 430, 286, 94),
			line("summary-vat", 502, 453, 286, "horizontal"), line("summary-ewt", 502, 476, 286, "horizontal"),
			line("summary-net", 502, 499, 286, "horizontal", borderBlue, 1),
			line("summary-net-fill", 502, 500, 286, "horizontal", paleBlue, 23),
			line("signature-top", 30, 546, width - 60, "horizontal"),
			line("signature-line-1", 45, 604, 223, "horizontal", "#64748b"),
			line("signature-line-2", 298, 604, 223, "horizontal", "#64748b"),
			line("signature-line-3", 551, 604, 223, "horizontal", "#64748b"),
			line("signature-divider-left", 30, 546, 96, "vertical"),
			line("signature-divider-1", 283, 546, 96, "vertical"),
			line("signature-divider-2", 536, 546, 96, "vertical"),
			line("signature-divider-right", 787, 546, 96, "vertical"),
			line("signature-bottom", 30, 642, 758, "horizontal"),
		],
		pageSetup,
		tableSetup: {
		x: 30, y: 328, width: width - 60, fontSize: 7, previewRows: 1, rowHeight: 27,
			showBorders: true, showHeader: true, headerBackgroundColor: paleBlue,
				excludedDefaultColumnKeys: ["payee", "debit", "credit"],
			preserveColumnOrder: true,
			cellPaddingX: 2,
			footerRow: {
				label: "TOTAL", labelColSpan: 4, labelAlign: "right", backgroundColor: paleBlue,
				cells: { grossAmount: "totalGrossAmount", vatAmount: "totalVatAmount", ewtAmount: "totalEwtAmount", netAmount: "totalNetAmount" },
			},
			borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
			columns,
		},
		marginSetup: { visible: true, top: 24, right: 24, bottom: 24, left: 24 },
	};
}

function getPettyCashReplenishmentCustomizeReportLayout(): CustomizeReportLayout {
	const width = 1056;
	const navy = "#102044";
	const blue = "#2384c3";
	const paleBlue = "#e7f4fd";
	const border = "#c6deed";
	const notesFontSize = 9;
	const field = (
		id: string, label: string, binding: string, x: number, y: number, fieldWidth: number,
		height = 18, fontSize = 10, bold = false, align: CustomizeReportField["align"] = "left",
		options: Partial<CustomizeReportField> = {},
	): CustomizeReportField => ({
		id, label, binding, type: "text", x, y, width: fieldWidth, height, fontSize, align, bold,
		visible: true, color: navy, ...options,
	});
	const text = (id: string, value: string, x: number, y: number, fieldWidth: number, options: Partial<CustomizeReportField> = {}) =>
		field(id, value, "", x, y, fieldWidth, 18, 10, false, "left", { value, ...options });
	const line = (
		id: string, x: number, y: number, length: number, orientation: CustomizeReportLine["orientation"],
		color = border, thickness = 1, atEndOfReport = false,
	): CustomizeReportLine => ({ id, label: id, x, y, length, orientation, color, thickness, visible: true, atEndOfReport });
	const box = (id: string, x: number, y: number, boxWidth: number, boxHeight: number, atEndOfReport = false): CustomizeReportLine[] => [
		line(`${id}-top`, x, y, boxWidth, "horizontal", border, 1, atEndOfReport),
		line(`${id}-bottom`, x, y + boxHeight, boxWidth, "horizontal", border, 1, atEndOfReport),
		line(`${id}-left`, x, y, boxHeight, "vertical", border, 1, atEndOfReport),
		line(`${id}-right`, x + boxWidth, y, boxHeight, "vertical", border, 1, atEndOfReport),
	];
	const endField = (id: string, label: string, binding: string, x: number, y: number, fieldWidth: number, options: Partial<CustomizeReportField> = {}) =>
		field(id, label, binding, x, y, fieldWidth, 18, 10, false, "left", { atEndOfReport: true, ...options });
	return {
		pageSetup: { ...CustomizeReportDefaultPageSetup, format: "Letter", orientation: "landscape", width, height: 816 },
		fields: [
			{ id: "pcr-company-logo", label: "Company Logo", binding: "companyLogo", type: "image", x: 26, y: 17, width: 274, height: 85, fontSize: 10, align: "left", bold: false, visible: true },
			field("companyName", "Company Name", "companyName", 321, 15, 425, 21, 16, true, "center"),
			field("companyAddress", "Company Address", "companyAddress", 321, 36, 425, 14, 11, false, "center"),
			field("vatRegTin", "VAT REG TIN", "vatRegTin", 321, 50, 425, 14, 11, false, "center"),
			field("telephoneNo", "Tel", "telephoneNo", 321, 64, 425, 14, 11, false, "center"),
			field("companyEmail", "Email", "companyEmail", 321, 78, 425, 14, 11, false, "center"),
			field("companyWebsite", "Website", "companyWebsite", 321, 92, 425, 14, 11, false, "center"),
			text("pcr-no-label", "PCR No.", 690, 170, 75, { bold: true }),
			field("documentNo", "PCR No.", "documentNo", 770, 170, 245),
			text("pcr-date-label", "PCR Date", 690, 195, 75, { bold: true }),
			field("documentDate", "PCR Date", "documentDate", 770, 195, 245),
			text("pcr-status-label", "Status", 690, 220, 75, { bold: true }),
			field("status", "Status", "status", 770, 220, 245),
			field("reportTitle", "Report Title", "reportTitle", 26, 118, width - 52, 39, 25, true, "center"),
			text("pcr-custodian-heading", "CUSTODIAN INFORMATION", 37, 170, 430, { bold: true }),
			text("pcr-custodian-label", "Party/Custodian Name", 37, 195, 120, { bold: true }),
			field("custodianName", "Party/Custodian Name", "custodianName", 164, 195, 310),
			text("pcr-remarks-label", "Remarks", 37, 220, 120, { bold: true }),
			field("remarks", "Remarks", "remarks", 164, 220, 310),
			endField("pcr-amount-words-label", "Amount in Words", "", 27, 11, 300, { value: "Amount in Words:", bold: true }),
			endField("amountInWords", "Amount in Words", "amountInWords", 27, 29, 700, { fontSize: 11 }),
			endField("pcr-gross-label", "Gross Amount", "", 674, 15, 220, { value: "Gross Amount" }),
			endField("totalGrossAmount", "Gross Amount", "totalGrossAmount", 930, 15, 90, { align: "right" }),
			endField("pcr-vat-label", "Less: VAT Amount", "", 674, 39, 220, { value: "Less: VAT Amount" }),
			endField("totalVatAmount", "VAT Amount", "totalVatAmount", 930, 39, 90, { align: "right" }),
			endField("pcr-ewt-label", "Less: EWT Amount", "", 674, 62, 220, { value: "Less: EWT Amount" }),
			endField("totalEwtAmount", "EWT Amount", "totalEwtAmount", 930, 62, 90, { align: "right" }),
			endField("pcr-total-label", "Net Amount", "", 674, 85, 220, { value: "Net Amount", bold: true }),
			endField("totalAmount", "Net Amount", "totalAmount", 930, 85, 90, { align: "right", bold: true }),
			endField("pcr-prepared-label", "Prepared by", "", 38, 137, 300, { value: "Prepared by:", bold: true }),
			endField("pcr-checked-label", "Checked by", "", 372, 137, 300, { value: "Checked by:", bold: true }),
			endField("pcr-approved-label", "Approved by", "", 707, 137, 300, { value: "Approved by:", bold: true }),
			endField("preparedBy", "Prepared by", "preparedBy", 38, 189, 300, { bold: true }),
			endField("verifiedBy", "Checked by", "verifiedBy", 372, 189, 300, { bold: true }),
			endField("approvedBy", "Approved by", "approvedBy", 707, 189, 300, { bold: true }),
			endField("preparedPosition", "Prepared by Position", "preparedPosition", 38, 207, 300),
			endField("verifiedPosition", "Checked by Position", "verifiedPosition", 372, 207, 300),
			endField("approvedPosition", "Approved by Position", "approvedPosition", 707, 207, 300),
			endField("pcr-notes-heading", "Notes", "", 28, 244, 300, { value: "Notes:", bold: true }),
			endField("pcr-notes", "Notes", "", 28, 261, 710, {
				value: "1. This report serves as a summary of petty cash vouchers for replenishment.\n2. All original receipts must be attached to the corresponding PCVs.\n3. Prepared from Gr8Books Neo. This is a system generated report.",
				height: 48, fontSize: notesFontSize,
			}),
			endField("pcr-generated-from", "Generated From", "", 774, 261, 256, { value: "Generated from Gr8Books Neo", align: "right", fontSize: notesFontSize }),
			endField("generatedAt", "Generated At", "generatedAt", 774, 273, 256, { align: "right", fontSize: notesFontSize }),
		],
		lines: [
			line("pcr-voucher-info-fill", 680, 166, 350, "horizontal", paleBlue, 76),
			line("pcr-header-rule", 26, 108, width - 52, "horizontal", navy),
			{ ...line("pcr-info-fill", 26, 166, 460, "horizontal", "#ffffff", 76), zIndex: 0 },
			line("pcr-info-heading-fill", 26, 166, 460, "horizontal", paleBlue, 24),
			...box("pcr-info", 26, 166, 460, 76),
			line("pcr-info-heading-bottom", 26, 190, 460, "horizontal"),
			line("pcr-info-row-bottom", 26, 216, 460, "horizontal"),
			line("pcr-info-label-divider", 156, 190, 52, "vertical"),
			line("pcr-summary-total-fill", 664, 80, 366, "horizontal", paleBlue, 25, true),
			...box("pcr-summary", 664, 11, 366, 94, true),
			line("pcr-summary-row-1", 664, 34, 366, "horizontal", border, 1, true),
			line("pcr-summary-row-2", 664, 57, 366, "horizontal", border, 1, true),
			line("pcr-summary-row-3", 664, 80, 366, "horizontal", border, 1, true),
			...box("pcr-prepared", 26, 126, 334, 102, true),
			...box("pcr-checked", 360, 126, 335, 102, true),
			...box("pcr-approved", 695, 126, 335, 102, true),
			line("pcr-prepared-signature", 38, 184, 310, "horizontal", navy, 1, true),
			line("pcr-checked-signature", 372, 184, 310, "horizontal", navy, 1, true),
			line("pcr-approved-signature", 707, 184, 310, "horizontal", navy, 1, true),
		],
		tableSetup: {
			x: 26, y: 270, width: width - 52, fontSize: 10, previewRows: 1, rowHeight: 27,
			showBorders: true, showHeader: true, headerBackgroundColor: paleBlue, cellPaddingX: 6,
			preserveColumnOrder: true,
			footerRow: {
				label: "TOTAL", labelColSpan: 4, labelAlign: "right", backgroundColor: paleBlue,
				cells: { grossAmount: "totalGrossAmount", netAmount: "totalNetAmount", vatAmount: "totalVatAmount", ewtAmount: "totalEwtAmount" },
			},
			borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
			columns: [
				{ key: "date", label: "PCV Date", width: 86, visible: true, align: "left" },
				{ key: "pettyCashNo", label: "PCV No.", width: 92, visible: true, align: "left" },
				{ key: "supplierName", label: "Supplier/Payee Name", width: 145, visible: true, align: "left" },
				{ key: "disbursementType", label: "Disbursement Type", width: 140, visible: true, align: "left" },
				{ key: "grossAmount", label: "Gross Amount", width: 95, visible: true, align: "right" },
				{ key: "netAmount", label: "Net of VAT", width: 90, visible: true, align: "right" },
				{ key: "vatAmount", label: "VAT Amount", width: 90, visible: true, align: "right" },
				{ key: "ewtAmount", label: "EWT Amount", width: 90, visible: true, align: "right" },
				{ key: "particulars", label: "Particulars", width: 150, visible: true, align: "left" },
			],
		},
		marginSetup: { visible: true, top: 20, right: 20, bottom: 20, left: 20 },
	};
}

export function normalizePettyCashReplenishmentLayout(layout: CustomizeReportLayout): CustomizeReportLayout {
	const hasOldDefault = layout.lines.length === 0 && layout.tableSetup?.y === 285
		&& layout.fields.some((field) => field.id === "preparedBy" && field.y === 685)
		&& layout.fields.some((field) => field.id === "amountInWords" && field.y === 590);
	if (hasOldDefault) return getPettyCashReplenishmentCustomizeReportLayout();

	const brandFieldIds = new Set(["pcr-brand-name", "pcr-brand-neo", "pcr-brand-tagline"]);
	const removedFieldIds = new Set(["pcr-slogan", "pcr-slogan-tagline", "pcr-fund-label", "pettyCashFund", "pcr-generated-label"]);
	const hasSideBySideEndSection = layout.fields.some((field) => field.id === "pcr-prepared-label" && field.y === 66)
		&& layout.lines.some((line) => line.id === "pcr-summary-top" && line.y === 57);
	const hasVoucherHeader = layout.fields.some((field) => field.id === "pcr-no-label");
	const defaults = getPettyCashReplenishmentCustomizeReportLayout();
	const logoField = defaults.fields.find((field) => field.id === "pcr-company-logo")!;
	const generatedFromField = defaults.fields.find((field) => field.id === "pcr-generated-from")!;
	const websiteField = defaults.fields.find((field) => field.id === "companyWebsite")!;
	const hasOldHeaderSpacing = layout.fields.some((field) => field.id === "companyAddress" && field.x === 321 && field.y === 37)
		&& layout.fields.some((field) => field.id === "companyEmail" && field.x === 321 && field.y === 89);
	const fields = layout.fields
		.filter((field) => !brandFieldIds.has(field.id) && !removedFieldIds.has(field.id))
		.map((field) => {
			if (hasOldHeaderSpacing && ["companyAddress", "vatRegTin", "telephoneNo", "companyEmail"].includes(field.id)) {
				const defaultField = defaults.fields.find((candidate) => candidate.id === field.id)!;
				return { ...field, y: defaultField.y, height: defaultField.height };
			}
			if (field.id === "pcr-company-logo") return { ...field, type: "image" as const, binding: "companyLogo", src: undefined };
			if ((field.id === "pcr-remarks-label" || field.id === "remarks") && field.y === 219) return { ...field, y: 195 };
			if (field.id === "pcr-no-label") return { ...field, x: 690, y: 170, width: 75 };
			if (field.id === "documentNo") return { ...field, x: 770, y: 170, width: 245 };
			if (field.id === "pcr-date-label") return { ...field, x: 690, y: 195, width: 75 };
			if (field.id === "documentDate") return { ...field, x: 770, y: 195, width: 245 };
			if (field.id === "pcr-status-label") return { ...field, x: 690, y: 220, width: 75 };
			if (field.id === "status") return { ...field, x: 770, y: 220, width: 245 };
			if (field.id === "pcr-custodian-heading") return { ...field, x: 37, y: 170, width: 430 };
			if (field.id === "pcr-custodian-label") return {
				...field,
				label: field.label === "Custodian Name" ? "Party/Custodian Name" : field.label,
				value: field.value === "Custodian Name" ? "Party/Custodian Name" : field.value,
				x: 37, y: 195, width: 120,
			};
			if (field.id === "custodianName") return {
				...field,
				label: field.label === "Custodian Name" ? "Party/Custodian Name" : field.label,
				x: 164, y: 195, width: 310,
			};
			if (field.id === "pcr-remarks-label") return { ...field, x: 37, y: 220, width: 120 };
			if (field.id === "remarks") return { ...field, x: 164, y: 220, width: 310 };
			if (field.id === "generatedAt" && field.x === 899 && field.y === 218) {
				return { ...field, x: 774, y: 273, width: 256, fontSize: 9, align: "right" as const };
			}
			if (field.id === "generatedAt" && field.x === 774 && field.y === 278) {
				return { ...field, y: 273 };
			}
			return field;
		});
	if (!fields.some((field) => field.id === "pcr-company-logo")) fields.unshift(logoField);
	if (!fields.some((field) => field.id === "pcr-generated-from")) fields.push(generatedFromField);

	const lines = layout.lines
		.filter((line) => line.id !== "pcr-slogan-rule")
		.map((line) => {
			if (line.id === "pcr-info-fill") return { ...line, x: 26, y: 166, length: 460, thickness: 76, zIndex: 0 };
			if (line.id === "pcr-info-top") return { ...line, x: 26, y: 166, length: 460 };
			if (line.id === "pcr-info-bottom") return { ...line, x: 26, y: 242, length: 460 };
			if (line.id === "pcr-info-left") return { ...line, x: 26, y: 166, length: 76 };
			if (line.id === "pcr-info-right") return { ...line, x: 486, y: 166, length: 76 };
			return line;
		});
	const endFieldIds = new Set(defaults.fields.filter((field) => field.atEndOfReport).map((field) => field.id));
	endFieldIds.add("pcr-summary-heading");
	const reportFields = hasSideBySideEndSection
		? [...fields.filter((field) => !endFieldIds.has(field.id)), ...defaults.fields.filter((field) => field.atEndOfReport)]
		: fields;
	const voucherHeaderFieldIds = new Set(["pcr-no-label", "documentNo", "pcr-date-label", "documentDate", "pcr-status-label", "status"]);
	const headerDefaults = defaults.fields.filter((field) => field.id === "pcr-custodian-heading");
	const withLeftHeader = fields.some((field) => field.id === "pcr-custodian-heading")
		? reportFields
		: [...reportFields, ...headerDefaults];
	const currentFields = hasVoucherHeader
		? withLeftHeader
		: [
			...withLeftHeader.filter((field) => !voucherHeaderFieldIds.has(field.id)),
			...defaults.fields.filter((field) => voucherHeaderFieldIds.has(field.id)),
		];
	const notesFontSize = currentFields.find((field) => field.id === "pcr-notes")?.fontSize ?? 9;
	const standardizedFields = currentFields.map((field) =>
		field.id === "pcr-generated-from" || field.id === "generatedAt" ? { ...field, fontSize: notesFontSize } : field,
	);
	if (!standardizedFields.some((field) => field.id === websiteField.id)) standardizedFields.push(websiteField);
	const reportLines = hasSideBySideEndSection
		? [
			...lines.filter((line) => !(line.atEndOfReport && /^pcr-(summary|prepared|checked|approved)/.test(line.id))),
			...defaults.lines.filter((line) => line.atEndOfReport),
		]
		: lines;
	const voucherInfoLines = defaults.lines.filter((line) => line.id.startsWith("pcr-voucher-info-"));
	const infoLines = defaults.lines.filter((line) => line.id.startsWith("pcr-info-"));
	const currentLines = [
		...reportLines.filter((line) => !line.id.startsWith("pcr-voucher-info-") && !line.id.startsWith("pcr-info-")),
		...infoLines,
		...voucherInfoLines,
	];
	return {
		...layout,
		fields: standardizedFields,
		lines: currentLines,
		tableSetup: layout.tableSetup
			? {
				...layout.tableSetup,
				...(layout.tableSetup.y === 253 || layout.tableSetup.y === 230 || layout.tableSetup.y === 250 ? { y: 270 } : {}),
				...(layout.tableSetup.previewRows === 7 ? { previewRows: 1 } : {}),
			}
			: layout.tableSetup,
	};
}

function getRevolvingFundCustomizeReportLayout(): CustomizeReportLayout {
	const layout = getPettyCashVoucherCustomizeReportLayout();
	return {
		...layout,
		fields: layout.fields.filter((field) => field.id !== "companyEmail" && field.id !== "companyWebsite").map((field) => {
			if (field.id === "payee-name-label") return { ...field, value: "Name", label: "Name" };
			if (field.id === "partyName") return { ...field, label: "Name" };
			if (field.id === "pcv-no-label") return { ...field, value: "RF No.", label: "RF No." };
			if (field.id === "documentNo") return { ...field, label: "RF No." };
			if (field.id === "pcv-date-label") return { ...field, value: "RF Date", label: "RF Date" };
			if (field.id === "documentDate") return { ...field, label: "RF Date" };
			if (field.id === "fund-heading") return { ...field, value: "REVOLVING FUND INFORMATION", label: "REVOLVING FUND INFORMATION" };
			if (field.id === "fund-label") return { ...field, value: "Revolving Fund", label: "Revolving Fund" };
			if (field.id === "pettyCashFund") return { ...field, label: "Revolving Fund" };
			return field;
		}),
		lines: layout.lines.map((line) => line.id === "company-divider" ? { ...line, y: 104 } : line),
	};
}

function getRevolvingFundReplenishmentCustomizeReportLayout(): CustomizeReportLayout {
	const layout = getPettyCashReplenishmentCustomizeReportLayout();
	const previousHeaderPositions: Record<string, number> = {
		companyAddress: 37,
		vatRegTin: 55,
		telephoneNo: 72,
		companyEmail: 89,
	};
	return {
		...layout,
		fields: layout.fields.filter((field) => field.id !== "companyWebsite").map((field) => {
			if (field.id in previousHeaderPositions) return {
				...field, y: previousHeaderPositions[field.id], height: 17,
				...(field.id === "telephoneNo" ? { label: "Telephone No." } : {}),
			};
			if (field.id === "pcr-no-label") return { ...field, value: "RFR No.", label: "RFR No." };
			if (field.id === "documentNo") return { ...field, label: "RFR No." };
			if (field.id === "pcr-date-label") return { ...field, value: "RFR Date", label: "RFR Date" };
			if (field.id === "documentDate") return { ...field, label: "RFR Date" };
			if (field.id === "reportTitle") return { ...field, value: "REVOLVING FUND REPLENISHMENT REPORT", label: "Report Title" };
			return field;
		}),
		tableSetup: layout.tableSetup
			? {
					...layout.tableSetup,
					columns: layout.tableSetup.columns.map((col) => {
						if (col.key === "date") return { ...col, label: "RF Date" };
						if (col.key === "pettyCashNo") return { ...col, label: "RF No." };
						return col;
					}),
				}
			: layout.tableSetup,
	};
}

function fundReportField(
	id: string, label: string, binding: string, x: number, y: number, fieldWidth: number,
	fontSize = 11, align: CustomizeReportField["align"] = "left", bold = false,
): CustomizeReportField {
	return {
		id, label, binding, type: "text", x, y, width: fieldWidth, height: 24,
		fontSize, align, bold, visible: true,
	};
}

function fundReportHeader(width: number): CustomizeReportField[] {
	return [
		fundReportField("companyName", "Company Name", "companyName", 220, 25, width - 440, 18, "center", true),
		fundReportField("companyAddress", "Company Address", "companyAddress", 175, 52, width - 350, 9, "center"),
		fundReportField("vatRegTin", "VAT REG TIN", "vatRegTin", 220, 70, width - 440, 9, "center"),
		fundReportField("telephoneNo", "Telephone No", "telephoneNo", 220, 88, width - 440, 9, "center"),
		fundReportField("reportTitle", "Report Title", "reportTitle", 35, 126, width - 70, 22, "center", true),
	];
}

function getFundVoucherCustomizeReportLayout(documentNoLabel: string, fundLabel: string): CustomizeReportLayout {
	const pageSetup = { ...CustomizeReportDefaultPageSetup };
	const width = pageSetup.width;
	const fields: CustomizeReportField[] = [
		...fundReportHeader(width),
		fundReportField("documentNo", documentNoLabel, "documentNo", width - 245, 172, 205, 12, "right", true),
		fundReportField("documentDate", "Date", "documentDate", width - 245, 198, 205, 10, "right"),
		fundReportField("partyName", "Payee / Claimant", "partyName", 38, 172, 380, 12, "left", true),
		fundReportField("pettyCashFund", fundLabel, "pettyCashFund", 38, 199, 380),
		fundReportField("remarks", "Remarks", "remarks", 38, 225, width - 76),
		fundReportField("amountInWords", "Amount in Words", "amountInWords", 38, 710, width - 360),
		{ ...fundReportField("totalLabel", "Total Label", "", width - 295, 710, 90, 10, "right", true), value: "Cash Released:" },
		fundReportField("totalAmount", "Cash Released", "totalAmount", width - 195, 710, 155, 13, "right", true),
		fundReportField("preparedBy", "Prepared By", "preparedBy", 40, 820, 190, 11, "center"),
		fundReportField("verifiedBy", "Checked By", "verifiedBy", Math.round(width / 2) - 95, 820, 190, 11, "center"),
		fundReportField("approvedBy", "Approved By", "approvedBy", width - 230, 820, 190, 11, "center"),
	];
	const columns: CustomizeReportTableSetup["columns"] = [
		{ key: "date", label: "Date", width: 65, visible: true, align: "left" },
		{ key: "supplierName", label: "Supplier / Payee", width: 105, visible: true, align: "left" },
		{ key: "particulars", label: "Particulars", width: 135, visible: true, align: "left" },
		{ key: "grossAmount", label: "Gross", width: 70, visible: true, align: "right" },
		{ key: "vatType", label: "VAT", width: 48, visible: true, align: "left" },
		{ key: "vatAmount", label: "VAT Amount", width: 80, visible: true, align: "right" },
		{ key: "ewtCode", label: "EWT", width: 55, visible: true, align: "left" },
		{ key: "ewtAmount", label: "EWT Amount", width: 80, visible: true, align: "right" },
		{ key: "netAmount", label: "Net of VAT", width: 80, visible: true, align: "right" },
	];
	return {
		fields,
		lines: [],
		pageSetup,
		tableSetup: {
			x: 35, y: 285, width: width - 70, fontSize: 8,
			previewRows: 4, rowHeight: 30, showBorders: true, showHeader: true,
			borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
			columns,
		},
		marginSetup: { visible: true, top: 25, right: 25, bottom: 25, left: 25 },
	};
}

function getFundReplenishmentCustomizeReportLayout(dateLabel: string, referenceLabel: string, fundLabel: string): CustomizeReportLayout {
	const pageSetup = { ...CustomizeReportDefaultPageSetup, orientation: "landscape" as const, width: 1056, height: 816 };
	const width = pageSetup.width;
	const fields: CustomizeReportField[] = [
		...fundReportHeader(width),
		fundReportField("documentNo", "Replenishment No.", "documentNo", width - 245, 172, 205, 12, "right", true),
		fundReportField("documentDate", "Date", "documentDate", width - 245, 198, 205, 10, "right"),
		fundReportField("partyName", "Custodian Name", "partyName", 38, 172, 380, 12, "left", true),
		fundReportField("pettyCashFund", fundLabel, "pettyCashFund", 38, 199, 380),
		fundReportField("remarks", "Remarks", "remarks", 38, 225, width - 76),
		fundReportField("amountInWords", "Amount in Words", "amountInWords", 38, 590, width - 360),
		{ ...fundReportField("totalLabel", "Total Label", "", width - 295, 590, 90, 10, "right", true), value: "Total:" },
		fundReportField("totalAmount", "Replenishment Amount", "totalAmount", width - 195, 590, 155, 13, "right", true),
		fundReportField("preparedBy", "Prepared By", "preparedBy", 40, 685, 190, 11, "center"),
		fundReportField("verifiedBy", "Checked By", "verifiedBy", Math.round(width / 2) - 95, 685, 190, 11, "center"),
		fundReportField("approvedBy", "Approved By", "approvedBy", width - 230, 685, 190, 11, "center"),
	];
	const columns: CustomizeReportTableSetup["columns"] = [
		{ key: "date", label: dateLabel, width: 90, visible: true, align: "left" },
		{ key: "pettyCashNo", label: referenceLabel, width: 90, visible: true, align: "left" },
		{ key: "supplierName", label: "Supplier / Payee", width: 150, visible: true, align: "left" },
		{ key: "disbursementType", label: "Disbursement Type", width: 140, visible: true, align: "left" },
		{ key: "grossAmount", label: "Gross", width: 90, visible: true, align: "right" },
		{ key: "netAmount", label: "Net of VAT", width: 90, visible: true, align: "right" },
		{ key: "vatAmount", label: "VAT Amount", width: 90, visible: true, align: "right" },
		{ key: "ewtAmount", label: "EWT Amount", width: 90, visible: true, align: "right" },
		{ key: "particulars", label: "Particulars", width: 140, visible: true, align: "left" },
	];
	return {
		fields,
		lines: [],
		pageSetup,
		tableSetup: {
			x: 35, y: 285, width: width - 70, fontSize: 10,
			previewRows: 4, rowHeight: 30, showBorders: true, showHeader: true,
			borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
			columns,
		},
		marginSetup: { visible: true, top: 25, right: 25, bottom: 25, left: 25 },
	};
}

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

function getCashAdvanceCustomizeReportLayout(): CustomizeReportLayout {
	const width = 1056;
	const navy = "#102044";
	const blue = "#2384c3";
	const paleBlue = "#dff2fc";
	const border = "#c6deed";
	const field = (
		id: string, label: string, binding: string, x: number, y: number, fieldWidth: number,
		fontSize = 10, bold = false, options: Partial<CustomizeReportField> = {},
	): CustomizeReportField => ({
		id, label, binding, type: "text", x, y, width: fieldWidth, height: 18, fontSize,
		align: "left", bold, visible: true, color: navy, ...options,
	});
	const text = (id: string, value: string, x: number, y: number, fieldWidth: number, options: Partial<CustomizeReportField> = {}) =>
		field(id, value, "", x, y, fieldWidth, 10, false, { value, ...options });
	const line = (
		id: string, x: number, y: number, length: number, orientation: CustomizeReportLine["orientation"],
		color = border, thickness = 1, atEndOfReport = false,
	): CustomizeReportLine => ({ id, label: id, x, y, length, orientation, color, thickness, visible: true, atEndOfReport });
	const box = (id: string, x: number, y: number, boxWidth: number, boxHeight: number, atEndOfReport = false): CustomizeReportLine[] => [
		line(`${id}-top`, x, y, boxWidth, "horizontal", border, 1, atEndOfReport),
		line(`${id}-bottom`, x, y + boxHeight, boxWidth, "horizontal", border, 1, atEndOfReport),
		line(`${id}-left`, x, y, boxHeight, "vertical", border, 1, atEndOfReport),
		line(`${id}-right`, x + boxWidth, y, boxHeight, "vertical", border, 1, atEndOfReport),
	];
	const endField = (id: string, label: string, binding: string, x: number, y: number, fieldWidth: number, options: Partial<CustomizeReportField> = {}) =>
		field(id, label, binding, x, y, fieldWidth, 10, false, { atEndOfReport: true, ...options });
	return {
		pageSetup: { ...CustomizeReportDefaultPageSetup, format: "Letter", orientation: "landscape", width, height: 816 },
		fields: [
			text("ca-brand-name", "Gr8Books", 27, 24, 198, { fontSize: 30, height: 41, bold: true }),
			text("ca-brand-neo", "Neo", 209, 26, 90, { fontSize: 29, height: 39, bold: true, color: blue }),
			text("ca-brand-tagline", "Smart Accounting for a Brighter Business", 28, 66, 275, { fontSize: 10 }),
			field("companyName", "Company Name", "companyName", 322, 15, 422, 16, true, { align: "center", height: 20 }),
			field("companyAddress", "Company Address", "companyAddress", 322, 36, 422, 10, false, { align: "center", height: 18 }),
			field("vatRegTin", "VAT REG TIN", "vatRegTin", 322, 54, 422, 10, false, { align: "center" }),
			field("telephoneNo", "Telephone No.", "telephoneNo", 322, 71, 422, 10, false, { align: "center" }),
			field("companyEmail", "Email", "companyEmail", 322, 87, 422, 10, false, { align: "center" }),
			field("companyWebsite", "Website", "companyWebsite", 322, 99, 422, 10, false, { align: "center", height: 13 }),
			text("ca-slogan", "People\nProcess\nTechnology", 873, 16, 154, { fontSize: 15, height: 62, bold: true }),
			text("ca-slogan-tagline", "for a Better Tomorrow", 873, 78, 160, { fontSize: 10 }),
			field("reportTitle", "Report Title", "reportTitle", 28, 120, 600, 29, true, { height: 43 }),
			text("ca-no-label", "CA No.", 764, 140, 95, { bold: true }),
			field("documentNo", "CA No.", "documentNo", 870, 137, 153, 20, true, { height: 31 }),
			text("employee-heading", "Employee Information", 38, 181, 300, { bold: true, fontSize: 12 }),
			text("project-heading", "Project / Account Information", 365, 181, 370, { bold: true, fontSize: 12 }),
			text("employee-code-label", "Employee Code", 39, 211, 115),
			text("employee-name-label", "Employee Name", 39, 233, 115),
			text("department-label", "Department", 39, 255, 115),
			text("position-label", "Position", 39, 277, 115),
			field("employeeCode", "Employee Code", "employeeCode", 163, 211, 180),
			field("partyName", "Employee Name", "partyName", 163, 233, 180),
			field("department", "Department", "department", 163, 255, 180),
			field("position", "Position", "position", 163, 277, 180),
			text("project-code-label", "Project Code", 366, 211, 105),
			text("project-name-label", "Project Name", 366, 233, 105),
			text("account-label", "Default Account", 366, 255, 105),
			text("center-label", "Cost Center", 366, 277, 105),
			text("purpose-label", "Purpose", 366, 295, 105),
			field("projectCode", "Project Code", "projectCode", 483, 211, 248),
			field("projectName", "Project Name", "projectName", 483, 233, 248),
			field("accountTitle", "Default Account", "accountTitle", 483, 255, 248),
			field("costCenter", "Cost Center", "costCenter", 483, 277, 248),
			field("ca-purpose", "Purpose", "purpose", 483, 295, 248, 10, false, { height: 31 }),
			text("ca-date-label", "CA Date", 764, 187, 110),
			text("liquidation-label", "Required Liquidation Date", 764, 212, 145),
			text("status-label", "Status", 764, 237, 110),
			field("documentDate", "CA Date", "documentDate", 914, 187, 112),
			field("liquidationDate", "Required Liquidation Date", "liquidationDate", 914, 212, 112),
			field("status", "Status", "status", 914, 237, 112),
			text("details-heading", "Cash Advance Details", 38, 338, 400, { bold: true, fontSize: 12 }),
			endField("terms-heading", "Terms and Conditions", "", 38, 17, 630, { value: "Terms and Conditions", bold: true, fontSize: 12 }),
			endField("terms", "Terms and Conditions", "terms", 39, 43, 622, { height: 79, fontSize: 10 }),
			endField("total-label", "Total Cash Advance Amount", "", 695, 18, 210, { value: "Total Cash Advance Amount", bold: true }),
			endField("totalAmount", "Total Cash Advance Amount", "totalAmount", 894, 15, 128, { fontSize: 19, bold: true, align: "right", height: 31 }),
			endField("requested-label", "Requested By", "", 38, 133, 225, { value: "Requested By:", bold: true }),
			endField("checked-label", "Checked By", "", 288, 133, 225, { value: "Checked By:", bold: true }),
			endField("approved-label", "Approved By", "", 538, 133, 225, { value: "Approved By:", bold: true }),
			endField("received-label", "Received By", "", 788, 133, 225, { value: "Received By:", bold: true }),
			endField("preparedBy", "Requested By", "preparedBy", 38, 193, 225, { bold: true }),
			endField("verifiedBy", "Checked By", "verifiedBy", 288, 193, 225, { bold: true }),
			endField("approvedBy", "Approved By", "approvedBy", 538, 193, 225, { bold: true }),
			endField("receivedBy", "Received By", "receivedBy", 788, 193, 225, { bold: true }),
			endField("preparedPosition", "Requested By Position", "preparedPosition", 38, 211, 225),
			endField("verifiedPosition", "Checked By Position", "verifiedPosition", 288, 211, 225),
			endField("approvedPosition", "Approved By Position", "approvedPosition", 538, 211, 225),
			endField("receivedPosition", "Received By Position", "receivedPosition", 788, 211, 225),
			endField("requestedDate", "Requested Date", "requestedDate", 38, 230, 225),
			endField("attachments-label", "Attachments", "", 28, 252, 120, { value: "Attachments:", bold: true }),
			endField("attachments", "Attachments", "attachments", 156, 252, 870),
		],
		lines: [
			line("ca-slogan-rule", 855, 16, 83, "vertical", blue),
			line("header-rule", 28, 114, width - 56, "horizontal", blue),
			line("ca-no-fill", 752, 135, 276, "horizontal", "#edf8fe", 40),
			...box("ca-no", 752, 135, 276, 40),
			line("employee-heading-fill", 28, 177, 321, "horizontal", paleBlue, 26),
			line("project-heading-fill", 357, 177, 386, "horizontal", paleBlue, 26),
			...box("employee-card", 28, 177, 321, 153),
			...box("project-card", 357, 177, 386, 153),
			line("details-heading-fill", 28, 334, width - 56, "horizontal", paleBlue, 26),
			...box("details-heading", 28, 334, width - 56, 26),
			line("terms-heading-fill", 28, 12, 641, "horizontal", paleBlue, 27, true),
			line("total-fill", 683, 12, 345, "horizontal", paleBlue, 40, true),
			...box("terms", 28, 12, 641, 108, true),
			...box("total", 683, 12, 345, 40, true),
			...box("requested", 28, 128, 246, 117, true),
			...box("checked", 279, 128, 246, 117, true),
			...box("approved", 530, 128, 246, 117, true),
			...box("received", 781, 128, 246, 117, true),
			line("requested-signature", 38, 185, 225, "horizontal", navy, 1, true),
			line("checked-signature", 288, 185, 225, "horizontal", navy, 1, true),
			line("approved-signature", 538, 185, 225, "horizontal", navy, 1, true),
			line("received-signature", 788, 185, 225, "horizontal", navy, 1, true),
		],
		tableSetup: {
			x: 28, y: 360, width: width - 56, fontSize: 10, previewRows: 5, rowHeight: 28,
			showBorders: true, showHeader: true, headerBackgroundColor: "#eef8fe", cellPaddingX: 6,
			preserveColumnOrder: true,
			borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
			columns: [
				{ key: "lineNo", label: "#", width: 42, visible: true, align: "center", headerAlign: "center" },
				{ key: "expenseCategory", label: "Expense Category", width: 176, visible: true, align: "left", headerAlign: "center" },
				{ key: "particulars", label: "Description / Particulars", width: 302, visible: true, align: "left", headerAlign: "center" },
				{ key: "dateNeeded", label: "Date Needed", width: 127, visible: true, align: "center", headerAlign: "center" },
				{ key: "amount", label: "Amount (PHP)", width: 139, visible: true, align: "right", headerAlign: "center" },
				{ key: "remarks", label: "Remarks", width: 214, visible: true, align: "left", headerAlign: "center" },
			],
		},
		marginSetup: { visible: true, top: 20, right: 20, bottom: 20, left: 20 },
	};
}

export function normalizeCashAdvanceLayout(layout: CustomizeReportLayout): CustomizeReportLayout {
	const isOldDefault = layout.lines.length === 1 && layout.lines[0]?.id === "header-rule"
		&& layout.tableSetup?.y === 350
		&& layout.fields.some((field) => field.id === "employee-code-label" && field.y === 185)
		&& layout.fields.some((field) => field.id === "attachments-label" && field.y === 755);
	return isOldDefault ? getCashAdvanceCustomizeReportLayout() : layout;
}

function getRequestForPaymentCustomizeReportLayout(): CustomizeReportLayout {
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
			cashDisbursementLabel("rfp-method-label", "Payment Type", 36, 236, 440),
			cashDisbursementLabel("rfp-project-label", "Project", 36, 262, 440),
			cashDisbursementLabel("rfp-remarks-label", "Remarks", 36, 292, 440),
			cashDisbursementField("documentNo", "RFP No.", "documentNo", 515, 166, 240, 13, true),
			cashDisbursementField("documentDate", "Request Date", "documentDate", 515, 192, 240),
			cashDisbursementField("dateNeeded", "Date Needed", "dateNeeded", 515, 218, 240),
			cashDisbursementField("status", "Status", "status", 515, 244, 240),
			cashDisbursementField("partyName", "Payee", "partyName", 36, 174, 440, 12, true),
			cashDisbursementField("partyAddress", "Address", "partyAddress", 36, 200, 440),
			cashDisbursementField("partyTin", "TIN", "partyTin", 36, 226, 440),
			cashDisbursementField("paymentType", "Payment Type", "paymentType", 36, 252, 440),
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
}

function getAdvancesToSuppliersCustomizeReportLayout(): CustomizeReportLayout {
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
}

export const CustomizeReportModuleOptions: CustomizeReportModuleOption[] = [
	{
		id: "cash-receipt-official-receipt",
		label: "Official Receipt",
		moduleCode: "OR",
		category: "Cash Receipt",
		reportTitle: "Official Receipt",
		documentPrefix: "OR",
	},
	{
		id: "cash-receipt-collection-receipt",
		label: "Collection Receipt",
		moduleCode: "CR",
		category: "Cash Receipt",
		reportTitle: "Collection Receipt",
		documentPrefix: "CR",
	},
	{
		id: "cash-receipt-acknowledgement-receipt",
		label: "Acknowledgement Receipt",
		moduleCode: "AR",
		category: "Cash Receipt",
		reportTitle: "Acknowledgement Receipt",
		documentPrefix: "AR",
	},
	{
		id: "cash-receipt-provisional-receipt",
		label: "Provisional Receipt",
		moduleCode: "PVR",
		category: "Cash Receipt",
		reportTitle: "Provisional Receipt",
		documentPrefix: "PVR",
	},
	{
		id: "cash-disbursement-disbursement-voucher",
		label: "Disbursement Voucher",
		moduleCode: "DV",
		category: "Cash Disbursement",
		reportTitle: "Disbursement Voucher",
		documentPrefix: "DV",
	},
	{
		id: "cash-disbursement-cash-voucher",
		label: "Cash Voucher",
		moduleCode: "CV",
		category: "Cash Disbursement",
		reportTitle: "Cash Voucher",
		documentPrefix: "CV",
	},
	{
		id: "cash-disbursement-cash-advance",
		label: "Cash Advance",
		moduleCode: "CA",
		category: "Cash Disbursement",
		reportTitle: "Cash Advance",
		documentPrefix: "CA",
	},
	{
		id: "cash-disbursement-petty-cash-voucher",
		label: "Petty Cash Voucher",
		moduleCode: "PCV",
		category: "Cash Disbursement",
		reportTitle: "Petty Cash Voucher",
		documentPrefix: "PCV",
	},
	{
		id: "cash-disbursement-petty-cash-replenishment",
		label: "Petty Cash Replenishment",
		moduleCode: "PCR",
		category: "Cash Disbursement",
		reportTitle: "Petty Cash Replenishment Report",
		documentPrefix: "PCR",
	},
	{
		id: "cash-disbursement-revolving-fund",
		label: "Revolving Fund",
		moduleCode: "RF",
		category: "Cash Disbursement",
		reportTitle: "Revolving Fund Voucher",
		documentPrefix: "RF",
	},
	{
		id: "cash-disbursement-revolving-fund-replenishment",
		label: "Revolving Fund Replenishment",
		moduleCode: "RFR",
		category: "Cash Disbursement",
		reportTitle: "Revolving Fund Replenishment Report",
		documentPrefix: "RFR",
	},
	{
		id: "cash-disbursement-request-for-payment",
		label: "Request For Payment",
		moduleCode: "RFP",
		category: "Cash Disbursement",
		reportTitle: "Request For Payment",
		documentPrefix: "RFP",
	},
	{
		id: "cash-disbursement-advances-to-suppliers",
		label: "Advances To Suppliers",
		moduleCode: "ATS",
		category: "Cash Disbursement",
		reportTitle: "Advances To Suppliers",
		documentPrefix: "ATS",
	},
	{
		id: "sales-sales-quotation",
		label: "Sales Quotation",
		moduleCode: "SQ",
		category: "Sales",
		reportTitle: "Sales Quotation",
		documentPrefix: "SQ",
	},
	{
		id: "sales-sales-invoice",
		label: "Sales Invoice",
		moduleCode: "SI",
		category: "Sales",
		reportTitle: "Sales Invoice",
		documentPrefix: "SI",
	},
	{
		id: "sales-billing-invoice",
		label: "Billing Invoice",
		moduleCode: "BI",
		category: "Sales",
		reportTitle: "Billing Invoice",
		documentPrefix: "BI",
	},
	{
		id: "sales-service-invoice",
		label: "Service Invoice",
		moduleCode: "SVI",
		category: "Sales",
		reportTitle: "Service Invoice",
		documentPrefix: "SVI",
	},
	{
		id: "accounts-payable-accounts-payable-voucher",
		label: "Accounts Payable Voucher",
		moduleCode: "APV",
		category: "Accounts Payable",
		reportTitle: "Accounts Payable Voucher",
		documentPrefix: "APV",
	},
	{
		id: "purchasing-purchase-request",
		label: "Purchase Request",
		moduleCode: "PR",
		category: "Purchasing",
		reportTitle: "Purchase Request",
		documentPrefix: "PR",
	},
	{
		id: "purchasing-canvass-form",
		label: "Canvass Form",
		moduleCode: "CF",
		category: "Purchasing",
		reportTitle: "Canvass Form",
		documentPrefix: "CF",
	},
	{
		id: "purchasing-purchase-order",
		label: "Purchase Order",
		moduleCode: "PO",
		category: "Purchasing",
		reportTitle: "Purchase Order",
		documentPrefix: "PO",
	},
	{
		id: "inventory-receiving-report",
		label: "Receiving Report",
		moduleCode: "RR",
		category: "Inventory",
		reportTitle: "Receiving Report",
		documentPrefix: "RR",
	},
	{
		id: "inventory-goods-receipt",
		label: "Goods Receipt",
		moduleCode: "GR",
		category: "Inventory",
		reportTitle: "Goods Receipt",
		documentPrefix: "GR",
	},
	{
		id: "inventory-inventory-count",
		label: "Inventory Count",
		moduleCode: "INC",
		category: "Inventory",
		reportTitle: "Inventory Count",
		documentPrefix: "INC",
	},
	{
		id: "inventory-material-request",
		label: "Material Request",
		moduleCode: "MR",
		category: "Inventory",
		reportTitle: "Material Request",
		documentPrefix: "MR",
	},
	{
		id: "inventory-pick-list",
		label: "Pick List",
		moduleCode: "PL",
		category: "Inventory",
		reportTitle: "Pick List",
		documentPrefix: "PL",
	},
	{
		id: "inventory-goods-issue",
		label: "Goods Issue",
		moduleCode: "GI",
		category: "Inventory",
		reportTitle: "Goods Issue",
		documentPrefix: "GI",
	},
	{
		id: "inventory-delivery-receipt",
		label: "Delivery Receipt",
		moduleCode: "DR",
		category: "Inventory",
		reportTitle: "Delivery Receipt",
		documentPrefix: "DR",
	},
];

export const CustomizeReportFields: CustomizeReportField[] = [
  {
    id: "logo-placeholder",
    label: "Logo Placeholder",
    binding: "",
    value: "Logo",
    type: "text",
    x: 78,
    y: 34,
    width: 72,
    height: 16,
    fontSize: 8,
    align: "center",
    bold: false,
    visible: true,
  },
  {
    id: "companyName",
    label: "Company Name",
    binding: "companyName",
    type: "text",
    x: 250,
    y: 28,
    width: 300,
    height: 18,
    fontSize: 14,
    align: "center",
    bold: true,
    visible: true,
  },
  {
    id: "vatRegTin",
    label: "VAT REG TIN",
    binding: "vatRegTin",
    type: "text",
    x: 250,
    y: 52,
    width: 300,
    height: 14,
    fontSize: 9,
    align: "center",
    bold: true,
    visible: true,
  },
  {
    id: "companyAddress",
    label: "Company Address",
    binding: "companyAddress",
    type: "text",
    x: 205,
    y: 74,
    width: 390,
    height: 14,
    fontSize: 9,
    align: "center",
    bold: true,
    visible: true,
  },
  {
    id: "telephoneNo",
    label: "Telephone No",
    binding: "telephoneNo",
    type: "text",
    x: 285,
    y: 96,
    width: 230,
    height: 14,
    fontSize: 9,
    align: "center",
    bold: true,
    visible: true,
  },
  {
    id: "reportTitle",
    label: "Report Title",
    binding: "reportTitle",
    type: "text",
    x: 32,
    y: 132,
    width: 420,
    height: 34,
    fontSize: 24,
    align: "left",
    bold: true,
    visible: true,
  },
  {
    id: "checkVoucherDate",
    label: "Check Voucher Date",
    binding: "checkVoucherDate",
    type: "text",
    x: 520,
    y: 126,
    width: 220,
    height: 16,
    fontSize: 9,
    align: "left",
    bold: true,
    visible: true,
  },
  {
    id: "partyName",
    label: "Pay To",
    binding: "partyName",
    type: "text",
    x: 28,
    y: 166,
    width: 470,
    height: 16,
    fontSize: 9,
    align: "left",
    bold: true,
    visible: true,
  },
  {
    id: "checkDmNo",
    label: "Check/DM No.",
    binding: "checkDmNo",
    type: "text",
    x: 520,
    y: 166,
    width: 220,
    height: 16,
    fontSize: 9,
    align: "left",
    bold: true,
    visible: true,
  },
  {
    id: "amountInWords",
    label: "Amount In Words",
    binding: "amountInWords",
    type: "text",
    x: 28,
    y: 192,
    width: 470,
    height: 16,
    fontSize: 9,
    align: "left",
    bold: true,
    visible: true,
  },
  {
    id: "refNo",
    label: "Reference No.",
    binding: "refNo",
    type: "text",
    x: 520,
    y: 192,
    width: 220,
    height: 16,
    fontSize: 9,
    align: "left",
    bold: true,
    visible: true,
  },
  {
    id: "purpose",
    label: "Purpose",
    binding: "purpose",
    type: "text",
    x: 28,
    y: 218,
    width: 710,
    height: 16,
    fontSize: 9,
    align: "left",
    bold: true,
    visible: true,
  },
  {
    id: "totalLabel",
    label: "Total Label",
    binding: "",
    value: "Total:",
    type: "text",
    x: 554,
    y: 544,
    width: 48,
    height: 15,
    fontSize: 9,
    align: "right",
    bold: true,
    visible: true,
  },
  {
    id: "totalAmount",
    label: "Total Debit",
    binding: "totalAmount",
    type: "currency",
    x: 608,
    y: 544,
    width: 88,
    height: 15,
    fontSize: 9,
    align: "right",
    bold: true,
    visible: true,
  },
  {
    id: "totalCredit",
    label: "Total Credit",
    binding: "totalCredit",
    type: "currency",
    x: 700,
    y: 544,
    width: 60,
    height: 15,
    fontSize: 9,
    align: "right",
    bold: true,
    visible: true,
  },
  {
    id: "preparedByLabel",
    label: "Prepared By Label",
    binding: "",
    value: "Prepared by:",
    type: "text",
    x: 28,
    y: 580,
    width: 120,
    height: 14,
    fontSize: 9,
    align: "left",
    bold: false,
    visible: true,
  },
  {
    id: "preparedBy",
    label: "Prepared By",
    binding: "preparedBy",
    type: "text",
    x: 48,
    y: 628,
    width: 150,
    height: 14,
    fontSize: 9,
    align: "center",
    bold: false,
    visible: true,
  },
  {
    id: "verifiedByLabel",
    label: "Verified By Label",
    binding: "",
    value: "Verified by:",
    type: "text",
    x: 224,
    y: 580,
    width: 120,
    height: 14,
    fontSize: 9,
    align: "left",
    bold: false,
    visible: true,
  },
  {
    id: "verifiedBy",
    label: "Verified By",
    binding: "verifiedBy",
    type: "text",
    x: 300,
    y: 628,
    width: 24,
    height: 14,
    fontSize: 9,
    align: "center",
    bold: false,
    visible: true,
  },
  {
    id: "approvedByLabel",
    label: "Approved By Label",
    binding: "",
    value: "Approved by:",
    type: "text",
    x: 434,
    y: 580,
    width: 120,
    height: 14,
    fontSize: 9,
    align: "left",
    bold: false,
    visible: true,
  },
  {
    id: "approvedBy",
    label: "Approved By",
    binding: "approvedBy",
    type: "text",
    x: 520,
    y: 628,
    width: 24,
    height: 14,
    fontSize: 9,
    align: "center",
    bold: false,
    visible: true,
  },
  {
    id: "dvNoLabel",
    label: "DV No. Label",
    binding: "",
    value: "DV NO.:",
    type: "text",
    x: 636,
    y: 580,
    width: 80,
    height: 14,
    fontSize: 9,
    align: "left",
    bold: true,
    visible: true,
  },
  {
    id: "documentNo",
    label: "Document No",
    binding: "documentNo",
    type: "text",
    x: 642,
    y: 616,
    width: 116,
    height: 42,
    fontSize: 20,
    align: "right",
    bold: true,
    visible: true,
  },
  {
    id: "paymentReceivedBy",
    label: "Payment Received By",
    binding: "",
    value: "PAYMENT RECEIVED BY:",
    type: "text",
    x: 22,
    y: 724,
    width: 180,
    height: 14,
    fontSize: 8,
    align: "left",
    bold: false,
    visible: true,
  },
];

export const CustomizeReportLines: CustomizeReportLine[] = [
  {
    id: "page-top-border",
    label: "Page Top Border",
    x: 20,
    y: 16,
    length: 754,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    visible: true,
  },
  {
    id: "page-left-border",
    label: "Page Left Border",
    x: 20,
    y: 16,
    length: 688,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    visible: true,
  },
  {
    id: "page-right-border",
    label: "Page Right Border",
    x: 774,
    y: 16,
    length: 688,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    visible: true,
  },
  {
    id: "company-bottom-border",
    label: "Company Bottom Border",
    x: 20,
    y: 122,
    length: 754,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    visible: true,
  },
  {
    id: "title-bottom-border",
    label: "Title Bottom Border",
    x: 20,
    y: 164,
    length: 754,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    visible: true,
  },
  {
    id: "payto-bottom-border",
    label: "Pay To Bottom Border",
    x: 20,
    y: 190,
    length: 754,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    visible: true,
  },
  {
    id: "pesos-bottom-border",
    label: "Pesos Bottom Border",
    x: 20,
    y: 216,
    length: 754,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    visible: true,
  },
  {
    id: "for-bottom-border",
    label: "Purpose Bottom Border",
    x: 20,
    y: 244,
    length: 754,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    visible: true,
  },
  {
    id: "body-bottom-border",
    label: "Body Bottom Border",
    x: 20,
    y: 316,
    length: 754,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    visible: true,
  },
  {
    id: "voucher-right-panel-line",
    label: "Voucher Right Panel Line",
    x: 512,
    y: 122,
    length: 94,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    visible: true,
  },
  {
    id: "table-total-bottom-border",
    label: "Table Total Bottom Border",
    x: 20,
    y: 566,
    length: 754,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    visible: true,
  },
  {
    id: "signature-bottom-border",
    label: "Signature Bottom Border",
    x: 20,
    y: 704,
    length: 754,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    visible: true,
  },
  {
    id: "prepared-box-right-border",
    label: "Prepared Box Right Border",
    x: 214,
    y: 566,
    length: 138,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    visible: true,
  },
  {
    id: "verified-box-right-border",
    label: "Verified Box Right Border",
    x: 430,
    y: 566,
    length: 138,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    visible: true,
  },
  {
    id: "approved-box-right-border",
    label: "Approved Box Right Border",
    x: 626,
    y: 566,
    length: 138,
    thickness: 1,
    orientation: "vertical",
    color: "#000000",
    visible: true,
  },
  {
    id: "payment-top-border",
    label: "Payment Top Border",
    x: 20,
    y: 714,
    length: 754,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    visible: true,
  },
  {
    id: "payment-bottom-border",
    label: "Payment Bottom Border",
    x: 20,
    y: 748,
    length: 754,
    thickness: 1,
    orientation: "horizontal",
    color: "#000000",
    visible: true,
  },
];

export const CustomizeReportPresetTemplates: CustomizeReportPresetTemplate[] = [
  {
    id: "crimson-purchase-order",
    name: "Default Template",
    description: "Purchase order layout with supplier, VAT summary, delivery details, and item table.",
    layout: PurchaseOrderCustomizeReportLayout,
  },
  {
    id: "standard-document",
    name: "Standard Document",
    description: "Header details, item table, total amount, and two signatories.",
    layout: {
      fields: CustomizeReportFields,
      lines: CustomizeReportLines,
      pageSetup: CustomizeReportDefaultPageSetup,
      tableSetup: {
        x: 20,
        y: 316,
        width: 754,
        fontSize: 8,
        previewRows: 4,
        rowHeight: 48,
        showBorders: true,
        showHeader: true,
        borderSetup: {
          top: true,
          right: true,
          bottom: true,
          left: true,
          insideHorizontal: true,
          insideVertical: true,
        },
        columns: [
          { key: "account", label: "Account", width: 190, visible: true, align: "left" },
          { key: "payee", label: "Payee", width: 145, visible: true, align: "left" },
          { key: "particulars", label: "Particulars", width: 170, visible: true, align: "left" },
          { key: "costCenter", label: "Cost Center", width: 105, visible: true, align: "left" },
          { key: "debit", label: "Debit", width: 90, visible: true, align: "right" },
          { key: "credit", label: "Credit", width: 90, visible: true, align: "right" },
        ],
      },
      marginSetup: {
        visible: true,
        top: 36,
        right: 36,
        bottom: 36,
        left: 36,
      },
    },
  },
  {
    id: "receipt-form",
    name: "Receipt Form",
    description: "Receipt layout with payment breakdown, receipt details, amount lines, and signature area.",
    layout: ReceiptCustomizeReportLayout,
  },
  {
    id: "compact-table",
    name: "Compact Table",
    description: "Tighter header spacing with a larger table area for longer line lists.",
    layout: {
      fields: [
        {
          id: "companyName",
          label: "Company Name",
          binding: "companyName",
          type: "text",
          x: 42,
          y: 28,
          width: 330,
          height: 24,
          fontSize: 18,
          align: "left",
          bold: true,
          visible: true,
        },
        {
          id: "reportTitle",
          label: "Report Title",
          binding: "reportTitle",
          type: "text",
          x: 42,
          y: 56,
          width: 330,
          height: 22,
          fontSize: 15,
          align: "left",
          bold: true,
          visible: true,
        },
        {
          id: "documentNo",
          label: "Document No",
          binding: "documentNo",
          type: "text",
          x: 548,
          y: 30,
          width: 180,
          height: 20,
          fontSize: 11,
          align: "right",
          bold: true,
          visible: true,
        },
        {
          id: "documentDate",
          label: "Document Date",
          binding: "documentDate",
          type: "date",
          x: 548,
          y: 54,
          width: 180,
          height: 20,
          fontSize: 11,
          align: "right",
          bold: false,
          visible: true,
        },
        {
          id: "partyName",
          label: "Party Name",
          binding: "partyName",
          type: "text",
          x: 42,
          y: 104,
          width: 330,
          height: 20,
          fontSize: 11,
          align: "left",
          bold: true,
          visible: true,
        },
        {
          id: "warehouse",
          label: "Warehouse",
          binding: "warehouse",
          type: "text",
          x: 42,
          y: 128,
          width: 330,
          height: 20,
          fontSize: 11,
          align: "left",
          bold: false,
          visible: true,
        },
        {
          id: "totalAmount",
          label: "Total Amount",
          binding: "totalAmount",
          type: "currency",
          x: 548,
          y: 930,
          width: 180,
          height: 24,
          fontSize: 13,
          align: "right",
          bold: true,
          visible: true,
        },
        {
          id: "preparedBy",
          label: "Prepared By",
          binding: "preparedBy",
          type: "text",
          x: 42,
          y: 992,
          width: 220,
          height: 22,
          fontSize: 11,
          align: "center",
          bold: false,
          visible: true,
        },
        {
          id: "approvedBy",
          label: "Approved By",
          binding: "approvedBy",
          type: "text",
          x: 506,
          y: 992,
          width: 220,
          height: 22,
          fontSize: 11,
          align: "center",
          bold: false,
          visible: true,
        },
      ],
      lines: [
        {
          id: "header-separator",
          label: "Header Separator",
          x: 42,
          y: 88,
          length: 686,
          thickness: 1,
          orientation: "horizontal",
          color: "#334155",
          visible: true,
        },
        {
          id: "detail-top-line",
          label: "Detail Top Line",
          x: 42,
          y: 172,
          length: 686,
          thickness: 1,
          orientation: "horizontal",
          color: "#334155",
          visible: true,
        },
        {
          id: "prepared-signature-line",
          label: "Prepared Signature Line",
          x: 42,
          y: 976,
          length: 220,
          thickness: 1,
          orientation: "horizontal",
          color: "#334155",
          visible: true,
        },
        {
          id: "approved-signature-line",
          label: "Approved Signature Line",
          x: 506,
          y: 976,
          length: 220,
          thickness: 1,
          orientation: "horizontal",
          color: "#334155",
          visible: true,
        },
      ],
      pageSetup: CustomizeReportDefaultPageSetup,
      tableSetup: {
        x: 42,
        y: 184,
        width: 686,
        fontSize: 10,
        previewRows: 4,
        rowHeight: 22,
        showBorders: true,
        showHeader: true,
        borderSetup: {
          top: true,
          right: true,
          bottom: true,
          left: true,
          insideHorizontal: true,
          insideVertical: true,
        },
        columns: [
          { key: "itemCode", label: "Item Code", width: 108, visible: true, align: "left" },
          { key: "description", label: "Description", width: 176, visible: true, align: "left" },
          { key: "qty", label: "Qty", width: 48, visible: true, align: "right" },
          { key: "uom", label: "UOM", width: 54, visible: true, align: "left" },
          { key: "unitCost", label: "Unit Cost", width: 78, visible: true, align: "right" },
          { key: "amount", label: "Amount", width: 96, visible: true, align: "right" },
        ],
      },
      marginSetup: {
        visible: true,
        top: 28,
        right: 36,
        bottom: 32,
        left: 36,
      },
    },
  },
  {
    id: "letterhead",
    name: "Letterhead",
    description: "Centered title, balanced document details, and wider signatory spacing.",
    layout: {
      fields: [
        {
          id: "companyName",
          label: "Company Name",
          binding: "companyName",
          type: "text",
          x: 187,
          y: 34,
          width: 420,
          height: 28,
          fontSize: 20,
          align: "center",
          bold: true,
          visible: true,
        },
        {
          id: "reportTitle",
          label: "Report Title",
          binding: "reportTitle",
          type: "text",
          x: 227,
          y: 70,
          width: 340,
          height: 24,
          fontSize: 16,
          align: "center",
          bold: true,
          visible: true,
        },
        {
          id: "documentNo",
          label: "Document No",
          binding: "documentNo",
          type: "text",
          x: 42,
          y: 132,
          width: 220,
          height: 22,
          fontSize: 12,
          align: "left",
          bold: true,
          visible: true,
        },
        {
          id: "documentDate",
          label: "Document Date",
          binding: "documentDate",
          type: "date",
          x: 506,
          y: 132,
          width: 220,
          height: 22,
          fontSize: 12,
          align: "right",
          bold: false,
          visible: true,
        },
        {
          id: "partyName",
          label: "Party Name",
          binding: "partyName",
          type: "text",
          x: 42,
          y: 168,
          width: 330,
          height: 22,
          fontSize: 12,
          align: "left",
          bold: true,
          visible: true,
        },
        {
          id: "warehouse",
          label: "Warehouse",
          binding: "warehouse",
          type: "text",
          x: 42,
          y: 194,
          width: 330,
          height: 22,
          fontSize: 12,
          align: "left",
          bold: false,
          visible: true,
        },
        {
          id: "totalAmount",
          label: "Total Amount",
          binding: "totalAmount",
          type: "currency",
          x: 548,
          y: 910,
          width: 180,
          height: 24,
          fontSize: 14,
          align: "right",
          bold: true,
          visible: true,
        },
        {
          id: "preparedBy",
          label: "Prepared By",
          binding: "preparedBy",
          type: "text",
          x: 42,
          y: 992,
          width: 220,
          height: 22,
          fontSize: 12,
          align: "center",
          bold: false,
          visible: true,
        },
        {
          id: "approvedBy",
          label: "Approved By",
          binding: "approvedBy",
          type: "text",
          x: 506,
          y: 992,
          width: 220,
          height: 22,
          fontSize: 12,
          align: "center",
          bold: false,
          visible: true,
        },
      ],
      lines: [
        {
          id: "title-separator",
          label: "Title Separator",
          x: 42,
          y: 112,
          length: 686,
          thickness: 1,
          orientation: "horizontal",
          color: "#334155",
          visible: true,
        },
        {
          id: "detail-top-line",
          label: "Detail Top Line",
          x: 42,
          y: 238,
          length: 686,
          thickness: 1,
          orientation: "horizontal",
          color: "#334155",
          visible: true,
        },
        {
          id: "prepared-signature-line",
          label: "Prepared Signature Line",
          x: 42,
          y: 976,
          length: 220,
          thickness: 1,
          orientation: "horizontal",
          color: "#334155",
          visible: true,
        },
        {
          id: "approved-signature-line",
          label: "Approved Signature Line",
          x: 506,
          y: 976,
          length: 220,
          thickness: 1,
          orientation: "horizontal",
          color: "#334155",
          visible: true,
        },
      ],
      pageSetup: CustomizeReportDefaultPageSetup,
      tableSetup: {
        x: 42,
        y: 254,
        width: 686,
        fontSize: 11,
        previewRows: 2,
        rowHeight: 26,
        showBorders: true,
        showHeader: true,
        borderSetup: {
          top: true,
          right: true,
          bottom: true,
          left: true,
          insideHorizontal: true,
          insideVertical: true,
        },
        columns: [
          { key: "itemCode", label: "Item Code", width: 116, visible: true, align: "left" },
          { key: "description", label: "Description", width: 144, visible: true, align: "left" },
          { key: "qty", label: "Qty", width: 48, visible: true, align: "right" },
          { key: "uom", label: "UOM", width: 58, visible: true, align: "left" },
          { key: "unitCost", label: "Unit Cost", width: 84, visible: true, align: "right" },
          { key: "amount", label: "Amount", width: 96, visible: true, align: "right" },
        ],
      },
      marginSetup: {
        visible: true,
        top: 36,
        right: 36,
        bottom: 36,
        left: 36,
      },
    },
  },
];

export function getCustomizeReportPresetTemplates(reportId: string): CustomizeReportPresetTemplate[] {
  const templates = CustomizeReportPresetTemplates.filter(
    (template) => template.id !== "crimson-purchase-order" || reportId === "purchasing-purchase-order",
  ).map((template) =>
    template.id === "standard-document" && reportId === "accounts-payable-accounts-payable-voucher"
      ? {
          ...template,
          description: "APV document with supplier and transaction details, expense and accounting entries, totals, approvals, and reference code.",
          layout: AccountsPayableVoucherStandardDocumentPreset,
        }
      : template.id === "standard-document" && reportId === "purchasing-purchase-order"
      ? {
          ...template,
          id: "standard-document",
          name: "Standard Document",
          description: "Purchase order document with company header, transaction details, item table, totals, approvals, and reference code.",
          layout: PurchaseOrderStandardDocumentPreset,
        }
      : template,
  );

  if (reportId !== "purchasing-purchase-order" && reportId !== "accounts-payable-accounts-payable-voucher") {
    return templates;
  }

  return templates.sort((left, right) => Number(right.id === "standard-document") - Number(left.id === "standard-document"));
}

export const CustomizeReportSampleData: CustomizeReportSampleDataType = {
  companyName: "Your Company Name Here",
  vatRegTin: "VAT REG TIN : 000-000-000-000",
  companyAddress: "Abc, 123, Sample, Malamig, City Of Mandaluyong, Ncr, Second District",
  telephoneNo: "Telephone No: 0967-237-4514",
  reportTitle: "DISBURSEMENT VOUCHER",
  documentNo: "DV-2026-\n0105",
  documentDate: "08/14/2026",
  checkVoucherDate: "Check Voucher Date: 08/14/2026",
  checkDmNo: "Check/DM No.: -",
  refNo: "Ref No.: -",
  partyName: "PAY TO: -",
  amountInWords: "PESOS: -",
  purpose: "FOR: -",
  warehouse: "",
  preparedBy: "Finance Shared Services",
  verifiedBy: "-",
  approvedBy: "-",
  totalAmount: 0,
  totalCredit: 0,
  items: [
    {
      account: "-",
      payee: "-",
      particulars: "-",
      costCenter: "-",
      debit: "",
      credit: "",
    },
  ],
};
