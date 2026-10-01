export type CustomizeReportAlign = "left" | "center" | "right";

export type CustomizeReportFieldType = "text" | "currency" | "date" | "number" | "image";
export type CustomizeReportCodeFormat = "barcode" | "qrcode";

export type CustomizeReportField = {
  id: string;
  label: string;
  binding: string;
  value?: string;
  src?: string;
  type: CustomizeReportFieldType;
  codeFormat?: CustomizeReportCodeFormat;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  lineHeight?: number;
  fontFamily?: string;
  color?: string;
  backgroundColor?: string;
  align: CustomizeReportAlign;
  verticalAlign?: "top" | "middle" | "bottom";
  bold: boolean;
  italic?: boolean;
  underline?: boolean;
  visible: boolean;
  repeatOnEveryPage?: boolean;
  atEndOfReport?: boolean;
  groupId?: string;
  locked?: boolean;
  zIndex?: number;
};

export type CustomizeReportLineOrientation = "horizontal" | "vertical";

export type CustomizeReportLine = {
  id: string;
  label: string;
  x: number;
  y: number;
  length: number;
  thickness: number;
  orientation: CustomizeReportLineOrientation;
  color: string;
  visible: boolean;
  repeatOnEveryPage?: boolean;
  atEndOfReport?: boolean;
  groupId?: string;
  locked?: boolean;
  zIndex?: number;
};

export type CustomizeReportPaperFormat =
  "A3" | "A4" | "A5" | "B4" | "B5" | "Executive" | "Folio" | "Legal" | "Letter" | "Statement" | "Tabloid" | "Custom";

export type CustomizeReportPageSetup = {
  format: CustomizeReportPaperFormat;
  orientation: "portrait" | "landscape";
  width: number;
  height: number;
  applyTo?: "whole-document" | "this-section";
  firstPageSource?: string;
  footerHeight?: number;
  headerHeight?: number;
  otherPagesSource?: string;
  showSectionGuides?: boolean;
};

export type CustomizeReportTableColumnKey = string;

export type CustomizeReportTableColumn = {
  key: CustomizeReportTableColumnKey;
  label: string;
  width: number;
  visible: boolean;
  align: CustomizeReportAlign;
  headerAlign?: CustomizeReportAlign;
};

export type CustomizeReportTableBorderSetup = {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
  insideHorizontal: boolean;
  insideVertical: boolean;
};

export type CustomizeReportTableSetup = {
  x: number;
  y: number;
  width: number;
  fontSize: number;
  headerAlign?: CustomizeReportAlign;
  headerBottomBorder?: boolean;
  cellPadding?: number;
  verticalAlign?: "top" | "middle" | "bottom";
  fontFamily?: string;
  color?: string;
  headerBackgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  excludedDefaultColumnKeys?: string[];
  preserveColumnOrder?: boolean;
  cellPaddingX?: number;
  footerRow?: {
    label: string;
    labelColSpan: number;
    labelAlign?: CustomizeReportAlign;
    cells: Record<string, string>;
    backgroundColor?: string;
  };
  previewRows: number;
  rowHeight: number;
  showBorders: boolean;
  showHeader: boolean;
  borderSetup: CustomizeReportTableBorderSetup;
  columns: CustomizeReportTableColumn[];
};

export type CustomizeReportMarginSetup = {
  visible: boolean;
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type CustomizeReportLayout = {
  fields: CustomizeReportField[];
  lines: CustomizeReportLine[];
  pageSetup: CustomizeReportPageSetup;
  tableSetup?: CustomizeReportTableSetup;
  marginSetup?: CustomizeReportMarginSetup;
};

export type CustomizeReportPresetTemplate = {
  id: string;
  name: string;
  description: string;
  layout: CustomizeReportLayout;
};

export type CustomizeReportModuleOption = {
  id: string;
  label: string;
  moduleCode: string;
  category: string;
  reportTitle: string;
  documentPrefix: string;
};

export type CustomizeReportDataRow = {
  [key: string]: number | string;
};

export type CustomizeReportSampleData = {
  companyName: string;
  vatRegTin: string;
  companyAddress: string;
  telephoneNo: string;
  reportTitle: string;
  documentNo: string;
  documentDate: string;
  checkVoucherDate: string;
  checkDmNo: string;
  refNo: string;
  partyName: string;
  amountInWords: string;
  purpose: string;
  warehouse: string;
  preparedBy: string;
  verifiedBy: string;
  approvedBy: string;
  totalAmount: number;
  totalCredit: number;
  items: CustomizeReportDataRow[];
};
