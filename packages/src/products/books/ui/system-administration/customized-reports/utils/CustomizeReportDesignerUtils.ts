import {
  AlignmentGuideThreshold,
  DefaultFieldColor,
  DefaultFontFamily,
  DefaultTableBorderSetup,
  DefaultMarginSetup,
  DefaultTableColumns,
  DefaultTableSetup,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import {
  CashAdvanceReportPreviewItems,
  CustomizeReportPaperSizes,
  PurchaseOrderCustomizeReportTableSetup,
  ReceiptCustomizeReportModuleIds,
  CustomizeReportStorageKey,
  isPcfRfCountSheetReportId,
} from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import {
  createPcfRfCountSheetSampleReportData,
  getPcfRfCountSheetReportFundType,
} from "@gr8books/frontend/products/books/data/system-administration/customized-reports/PcfRfCountSheetStandardDocumentPreset";
import type {
  AlignmentGuide,
  ReportElementBounds,
  SelectedElementKey,
  SnapPosition,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportDesignerTypes";
import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
  CustomizeReportMarginSetup,
  CustomizeReportModuleOption,
  CustomizeReportPageSetup,
  CustomizeReportPaperFormat,
  CustomizeReportSampleData as CustomizeReportSampleDataType,
  CustomizeReportTableBorderSetup,
  CustomizeReportTableSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function cloneLayout(layout: CustomizeReportLayout): CustomizeReportLayout {
  return {
    fields: layout.fields.map((field) => ({ ...field })),
    lines: layout.lines.map((line) => ({ ...line })),
    pageSetup: getPageSetupWithDefaults(layout.pageSetup),
    tableSetup: layout.tableSetup
      ? {
          ...layout.tableSetup,
          borderSetup: getTableBorderSetup(layout.tableSetup),
          columns: layout.tableSetup.columns.map((column) => ({ ...column })),
        }
      : undefined,
    marginSetup: layout.marginSetup ? { ...layout.marginSetup } : undefined,
  };
}

export function getTableSetupWithDefaults(
  tableSetup?: CustomizeReportTableSetup,
  defaultColumns = DefaultTableColumns,
  excludedColumnKeys: string[] = [],
) {
  const configuredColumns = tableSetup?.columns || [];
  const excludedDefaultColumnKeys = new Set(tableSetup?.excludedDefaultColumnKeys || []);
  const fallbackBorderValue = tableSetup?.showBorders ?? DefaultTableSetup.showBorders;
  const fallbackBorderSetup = createUniformTableBorderSetup(fallbackBorderValue);
  const defaultColumnKeys = new Set([...defaultColumns.map((column) => column.key), ...excludedColumnKeys]);
  const mergedDefaultColumns = defaultColumns
    .filter((column) => !excludedDefaultColumnKeys.has(column.key))
    .map((defaultColumn) => ({
      ...defaultColumn,
      ...(configuredColumns.find((column) => column.key === defaultColumn.key) || {}),
    }));
  const customColumns = configuredColumns.filter(
    (column) => !defaultColumnKeys.has(column.key) && !excludedDefaultColumnKeys.has(column.key),
  );

  const orderedColumns = configuredColumns
    .filter((column) => !excludedDefaultColumnKeys.has(column.key))
    .map((column) => ({
      ...(DefaultTableColumns.find((defaultColumn) => defaultColumn.key === column.key) || {}),
      ...column,
    }));

  return {
    ...(tableSetup || DefaultTableSetup),
    fontFamily: tableSetup?.fontFamily ?? DefaultTableSetup.fontFamily,
    color: tableSetup?.color ?? DefaultTableSetup.color,
    bold: tableSetup?.bold ?? DefaultTableSetup.bold,
    italic: tableSetup?.italic ?? DefaultTableSetup.italic,
    underline: tableSetup?.underline ?? DefaultTableSetup.underline,
    previewRows: tableSetup?.previewRows ?? DefaultTableSetup.previewRows,
    showHeader: tableSetup?.showHeader ?? DefaultTableSetup.showHeader,
    borderSetup: {
      ...fallbackBorderSetup,
      ...(tableSetup?.borderSetup || {}),
    },
    columns: tableSetup?.preserveColumnOrder ? orderedColumns : [...mergedDefaultColumns, ...customColumns],
  };
}

export function getPurchaseOrderCustomizeReportTableSetup(tableSetup?: CustomizeReportTableSetup) {
  if (tableSetup?.columns.some((column) => column.key === "discountRate")) {
    return getTableSetupWithDefaults(tableSetup, tableSetup.columns);
  }

  const legacyTable = tableSetup?.x === 29 && tableSetup.y === 370 && tableSetup.width === 737;
  const previousColumnWidths: Record<string, number> = {
    lineNo: 61,
    prNo: 79,
    description: 287,
    uom: 50,
    qty: 55,
    unitCost: 102,
    grossAmount: 103,
  };
  const migratedTableSetup = legacyTable
    ? {
        ...tableSetup,
        x: PurchaseOrderCustomizeReportTableSetup.x,
        y: PurchaseOrderCustomizeReportTableSetup.y,
        width: PurchaseOrderCustomizeReportTableSetup.width,
        fontSize: tableSetup.fontSize === 8 ? PurchaseOrderCustomizeReportTableSetup.fontSize : tableSetup.fontSize,
        rowHeight: tableSetup.rowHeight === 39 ? PurchaseOrderCustomizeReportTableSetup.rowHeight : tableSetup.rowHeight,
        previewRows: tableSetup.previewRows === 5 ? PurchaseOrderCustomizeReportTableSetup.previewRows : tableSetup.previewRows,
        headerAlign: PurchaseOrderCustomizeReportTableSetup.headerAlign,
        headerBottomBorder: PurchaseOrderCustomizeReportTableSetup.headerBottomBorder,
        cellPadding: PurchaseOrderCustomizeReportTableSetup.cellPadding,
        verticalAlign: PurchaseOrderCustomizeReportTableSetup.verticalAlign,
        borderSetup: { ...tableSetup.borderSetup, insideHorizontal: false },
        columns: tableSetup.columns.map((column) => ({
          ...column,
          width:
            column.width === previousColumnWidths[column.key]
              ? (PurchaseOrderCustomizeReportTableSetup.columns.find((candidate) => candidate.key === column.key)?.width ?? column.width)
              : column.width,
        })),
      }
    : tableSetup;
  return getTableSetupWithDefaults(
    migratedTableSetup || PurchaseOrderCustomizeReportTableSetup,
    PurchaseOrderCustomizeReportTableSetup.columns,
    DefaultTableColumns.map((column) => column.key),
  );
}

export function getPageSetupWithDefaults(pageSetup?: CustomizeReportPageSetup): CustomizeReportPageSetup {
  return {
    ...getPageSetup(pageSetup?.format || "Letter", pageSetup?.orientation || "portrait"),
    ...(pageSetup || {}),
    applyTo: pageSetup?.applyTo || "whole-document",
    firstPageSource: pageSetup?.firstPageSource || "Default tray",
    footerHeight: pageSetup?.footerHeight ?? 96,
    headerHeight: pageSetup?.headerHeight ?? 104,
    otherPagesSource: pageSetup?.otherPagesSource || "Default tray",
    showSectionGuides: pageSetup?.showSectionGuides ?? true,
  };
}

export function createUniformTableBorderSetup(isVisible: boolean): CustomizeReportTableBorderSetup {
  return {
    top: isVisible,
    right: isVisible,
    bottom: isVisible,
    left: isVisible,
    insideHorizontal: isVisible,
    insideVertical: isVisible,
  };
}

export function getTableBorderSetup(tableSetup: CustomizeReportTableSetup) {
  return {
    ...DefaultTableBorderSetup,
    ...createUniformTableBorderSetup(tableSetup.showBorders),
    ...tableSetup.borderSetup,
  };
}

export function getMarginSetupWithDefaults(marginSetup?: CustomizeReportMarginSetup) {
  return {
    ...DefaultMarginSetup,
    ...(marginSetup || {}),
  };
}

export function getSelectedElementKey(type: "field" | "line" | "table", id: string): SelectedElementKey {
  return `${type}:${id}` as SelectedElementKey;
}

export function parseSelectedElementKey(key: SelectedElementKey) {
  const [type, id] = key.split(":") as ["field" | "line" | "table", string];
  return { type, id };
}

export function escapeHtml(value: unknown) {
  return normalizeCustomizeReportValue(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function normalizeCustomizeReportValue(value: unknown) {
  const text = String(value ?? "");
  return text.trim() === "-" ? "" : text;
}

export function isEditableElement(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
}

export function getFieldBounds(field: CustomizeReportField): ReportElementBounds {
  return {
    id: field.id,
    label: field.label,
    type: "field",
    x: field.x,
    y: field.y,
    width: field.width,
    height: field.height,
  };
}

export function getLineBounds(line: CustomizeReportLine): ReportElementBounds {
  return {
    id: line.id,
    label: line.label,
    type: "line",
    x: line.x,
    y: line.y,
    width: line.orientation === "horizontal" ? line.length : line.thickness,
    height: line.orientation === "horizontal" ? line.thickness : line.length,
  };
}

export function getTableBounds(tableSetup: CustomizeReportTableSetup, includeSummaryRow = false): ReportElementBounds {
  return {
    id: "items-table",
    label: "Items Table",
    type: "table",
    x: tableSetup.x,
    y: tableSetup.y,
    width: tableSetup.width,
    height:
      tableSetup.rowHeight *
      ((tableSetup.previewRows ?? DefaultTableSetup.previewRows) + (tableSetup.showHeader ? 1 : 0) + (includeSummaryRow || tableSetup.footerRow ? 1 : 0)),
  };
}

export function getReportEndSectionPreviewOffset(
  fields: CustomizeReportField[],
  lines: CustomizeReportLine[],
  tableSetup: CustomizeReportTableSetup,
) {
  const endPositions = [
    ...fields.filter((field) => field.visible && field.atEndOfReport).map((field) => field.y),
    ...lines.filter((line) => line.visible && line.atEndOfReport).map((line) => line.y),
  ];

  if (endPositions.length === 0) return 0;

  const tableBottom = tableSetup.y + tableSetup.rowHeight * (
    tableSetup.previewRows + Number(tableSetup.showHeader) + Number(Boolean(tableSetup.footerRow))
  );
  const endTop = Math.min(...endPositions);
  if (fields.some((field) => field.id === "pcv-no-label")) return Math.max(0, tableBottom + 16 - endTop);
  return endTop < tableSetup.y ? tableBottom : 0;
}

export function getVisibleElementBounds(
  fields: CustomizeReportField[],
  lines: CustomizeReportLine[],
  tableSetup: CustomizeReportTableSetup,
  excludedElementId?: string,
  includeSummaryRow = false,
) {
  return [
    ...fields.filter((field) => field.visible).map(getFieldBounds),
    ...lines.filter((line) => line.visible).map(getLineBounds),
    getTableBounds(tableSetup, includeSummaryRow),
  ].filter((element) => element.id !== excludedElementId);
}

export function getSnappedPosition(
  activeElement: ReportElementBounds,
  candidateElements: ReportElementBounds[],
  pageSetup: CustomizeReportPageSetup,
): SnapPosition {
  let nextX = activeElement.x;
  let nextY = activeElement.y;
  let bestVerticalMatch: { distance: number; offset: number; guide: AlignmentGuide } | null = null;
  let bestHorizontalMatch: { distance: number; offset: number; guide: AlignmentGuide } | null = null;

  const activeVerticalPoints = [activeElement.x, activeElement.x + activeElement.width / 2, activeElement.x + activeElement.width];
  const activeHorizontalPoints = [activeElement.y, activeElement.y + activeElement.height / 2, activeElement.y + activeElement.height];

  for (const candidateElement of candidateElements) {
    const candidateVerticalPoints = [
      candidateElement.x,
      candidateElement.x + candidateElement.width / 2,
      candidateElement.x + candidateElement.width,
    ];
    const candidateHorizontalPoints = [
      candidateElement.y,
      candidateElement.y + candidateElement.height / 2,
      candidateElement.y + candidateElement.height,
    ];

    for (const activePoint of activeVerticalPoints) {
      for (const candidatePoint of candidateVerticalPoints) {
        const offset = candidatePoint - activePoint;
        const distance = Math.abs(offset);

        if (distance <= AlignmentGuideThreshold && (!bestVerticalMatch || distance < bestVerticalMatch.distance)) {
          bestVerticalMatch = {
            distance,
            offset,
            guide: {
              id: `vertical-${candidateElement.id}-${Math.round(candidatePoint)}`,
              orientation: "vertical",
              position: Math.round(candidatePoint),
              start: Math.max(0, Math.min(activeElement.y, candidateElement.y) - 14),
              end: Math.min(
                pageSetup.height,
                Math.max(activeElement.y + activeElement.height, candidateElement.y + candidateElement.height) + 14,
              ),
            },
          };
        }
      }
    }

    for (const activePoint of activeHorizontalPoints) {
      for (const candidatePoint of candidateHorizontalPoints) {
        const offset = candidatePoint - activePoint;
        const distance = Math.abs(offset);

        if (distance <= AlignmentGuideThreshold && (!bestHorizontalMatch || distance < bestHorizontalMatch.distance)) {
          bestHorizontalMatch = {
            distance,
            offset,
            guide: {
              id: `horizontal-${candidateElement.id}-${Math.round(candidatePoint)}`,
              orientation: "horizontal",
              position: Math.round(candidatePoint),
              start: Math.max(0, Math.min(activeElement.x, candidateElement.x) - 14),
              end: Math.min(
                pageSetup.width,
                Math.max(activeElement.x + activeElement.width, candidateElement.x + candidateElement.width) + 14,
              ),
            },
          };
        }
      }
    }
  }

  if (bestVerticalMatch) {
    nextX += bestVerticalMatch.offset;
  }

  if (bestHorizontalMatch) {
    nextY += bestHorizontalMatch.offset;
  }

  return {
    x: clamp(Math.round(nextX), 0, pageSetup.width - activeElement.width),
    y: clamp(Math.round(nextY), 0, pageSetup.height - activeElement.height),
    guides: [...(bestVerticalMatch ? [bestVerticalMatch.guide] : []), ...(bestHorizontalMatch ? [bestHorizontalMatch.guide] : [])],
  };
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function getFieldPreviewValue(field: CustomizeReportField, data: Record<string, unknown>) {
  if (field.type === "image") {
    return field.label;
  }

  if (field.value !== undefined) {
    return normalizeCustomizeReportValue(field.value);
  }

  const value = data[field.binding];

  if (field.type === "currency" && typeof value === "number") {
    return formatCurrency(value);
  }

  return String(value ?? (field.id.startsWith("dv-standard-") || field.id.startsWith("sq-standard-") ? "" : field.label));
  return normalizeCustomizeReportValue(value ?? field.label);
}

export function getReportStorageKey(reportId: string, branchUnitId?: number | null) {
  return `${CustomizeReportStorageKey}.${reportId}${branchUnitId ? `.branch.${branchUnitId}` : ""}`;
}

export function getReportData(data: CustomizeReportSampleDataType, report: CustomizeReportModuleOption) {
  const isDisbursementVoucher = report.id === "cash-disbursements-disbursement-voucher";
  const isReceiptReport = ReceiptCustomizeReportModuleIds.includes(report.id as (typeof ReceiptCustomizeReportModuleIds)[number]);
  const isPettyCash = ["PCV", "PCR", "RF", "RFR"].includes(report.moduleCode);
  const isPettyCashVoucher = report.moduleCode === "PCV";
  const isCashAdvance = report.moduleCode === "CA";
  const isRequestForPayment = report.moduleCode === "RFP";
  const isSupplierAdvance = report.moduleCode === "ATS";
  const isPurchaseRequest = report.id === "purchasing-purchase-request";

  if (isPurchaseRequest) {
    return {
      ...data,
      companyName: "",
      vatRegTin: "",
      companyAddress: "",
      telephoneNo: "",
      companyWebsite: "",
      logoImageUrl: "",
      reportTitle: "PURCHASE REQUEST",
      documentNo: "",
      documentDate: "",
      status: "",
      requestedBy: "",
      department: "",
      project: "",
      purchaseType: "",
      supplier: "",
      requiredDate: "",
      currencyCode: "",
      exchangeRate: "",
      currencyDetails: "",
      partyName: "",
      purpose: "",
      preparedBy: "",
      preparedByRole: "",
      reviewedBy: "",
      reviewedByRole: "",
      approvedBy: "",
      approvedByRole: "",
      barcodeText: "",
      totalAmount: "",
      totalCredit: "",
      items: [],
    };
  }

  if (report.moduleCode === "PCR") {
    const sampleRows = [
      ["PCV-000001", "Easy Trip", "Toll Fee", "330.00", "294.64", "35.36", "5.89", "Site Visit - ACCC"],
      ["PCV-000002", "Petron", "Gasoline", "350.00", "312.50", "37.50", "3.13", "Site Visit - ACCC"],
      ["PCV-000003", "Lalamove", "Delivery/Transportation", "100.00", "89.29", "10.71", "1.79", "Pickup of check collection"],
      ["PCV-000004", "DITO", "Prepaid Load", "199.00", "177.68", "21.32", "3.55", "Prepaid load"],
      ["PCV-000005", "Jollibee", "Meals / Representation", "500.00", "446.43", "53.57", "4.48", "Representation"],
    ];
    return {
      ...data,
      companyName: "Sample Company",
      companyAddress: "Address 123 Sample Street, Sample City",
      vatRegTin: "VAT REG TIN: 000-000-000-000",
      telephoneNo: "Tel: 000-000-0000",
      companyEmail: "Email: accounts@example.com",
      companyWebsite: "www.example.com",
      reportTitle: "PETTY CASH REPLENISHMENT REPORT",
      custodianName: "Sample Custodian",
      pettyCashFund: "Petty Cash Fund - Main",
      remarks: "PCV-000001 to PCV-000005",
      documentDate: "September 22, 2026",
      amountInWords: "One Thousand Four Hundred Seventy-Nine Pesos Only",
      preparedBy: "Sample Custodian",
      preparedPosition: "Petty Cash Custodian",
      verifiedBy: "Sample Supervisor",
      verifiedPosition: "Accounting Supervisor",
      approvedBy: "Sample Manager",
      approvedPosition: "Finance Manager",
      generatedAt: "September 22, 2026 05:25 PM",
      totalGrossAmount: "₱1,479.00",
      totalNetAmount: "₱1,320.54",
      totalVatAmount: "₱158.46",
      totalEwtAmount: "₱18.84",
      totalAmount: "₱1,460.16",
      items: sampleRows.map(([pettyCashNo, supplierName, disbursementType, grossAmount, netAmount, vatAmount, ewtAmount, particulars]) => ({
        date: "Sep 22, 2026", pettyCashNo, supplierName, disbursementType, grossAmount: `₱${grossAmount}`,
        netAmount: `₱${netAmount}`, vatAmount: `₱${vatAmount}`, ewtAmount: `₱${ewtAmount}`, particulars,
      })),
    };
  }

  if (isPcfRfCountSheetReportId(report.id)) {
    return {
      ...data,
      ...createPcfRfCountSheetSampleReportData(getPcfRfCountSheetReportFundType(report.id)),
    };
  }

  if (report.moduleCode === "CA") {
    return {
      ...data,
      companyName: "Sample Company",
      companyAddress: "123 Sample Street, Sample City",
      vatRegTin: "VAT REG TIN: 000-000-000-000",
      telephoneNo: "Tel: 000-000-0000",
      companyEmail: "Email: accounts@example.com",
      companyWebsite: "www.example.com",
      reportTitle: "CASH ADVANCE",
      documentNo: "CA-000083",
      documentDate: "September 23, 2026",
      liquidationDate: "October 7, 2026",
      status: "Open",
      employeeCode: "EMP-00015",
      partyName: "Juan Dela Cruz",
      department: "Sales and Marketing",
      position: "Sales Executive",
      projectCode: "PRJ-2026-001",
      projectName: "Client Meeting - Cebu",
      accountTitle: "Cash Advance - Employees",
      costCenter: "Sales and Marketing",
      purpose: "Travel and accommodation for client meeting in Cebu",
      terms: "1. This cash advance shall be used for the purpose stated above.\n2. All expenses shall be supported with official receipts and liquidated on time.\n3. Any unutilized amount shall be returned to the company.\n4. Failure to liquidate on time may result in deduction from salary.",
      totalAmount: "₱17,500.00",
      preparedBy: "Juan Dela Cruz",
      preparedPosition: "Sales Executive",
      verifiedBy: "Maria Santos",
      verifiedPosition: "Accounting Staff",
      approvedBy: "Randel Crusem",
      approvedPosition: "Operations Manager",
      receivedBy: "Juan Dela Cruz",
      receivedPosition: "Employee",
      requestedDate: "Date: 09/23/2026",
      attachments: "☐  Itinerary / Quotation       ☐  Booking Confirmation       ☐  Other: _______________",
      items: CashAdvanceReportPreviewItems.map((item) => ({ ...item })),
    };
  }

  if (report.id === "purchasing-purchase-order") {
    return {
      ...data,
      companyName: "",
      branchName: "",
      vatRegTin: "",
      companyAddress: "",
      companyWebsite: "",
      companyContactLine: "",
      logoImageUrl: "",
      telephoneNo: "",
      reportTitle: "PURCHASE ORDER",
      documentSubtitle: "",
      purchaseType: "",
      documentNo: "",
      documentDate: "",
      deliveryDate: "",
      status: "",
      partyName: "",
      contactPerson: "",
      contactNo: "",
      emailAddress: "",
      address: "",
      amountExVat: "",
      discountAmount: "",
      netBeforeVatAmount: "",
      totalVatAmount: "",
      totalAmount: "",
      currency: "",
      companyTin: "",
      totalAmountWithCurrency: "",
      totalGrossWithCurrency: "",
      discountWithCurrency: "",
      vatWithCurrency: "",
      currencySymbol: "",
      projectCode: "",
      projectName: "",
      reference: "",
      remarks: "",
      termsOfPayment: "",
      termsAndConditions: "",
      reviewedBy: "",
      referenceCodeImage: "",
      verificationLabel: "",
      generatedFooter: "",
      amountInWords: "",
      purpose: "",
      preparedBy: "",
      verifiedBy: "",
      recommendedBy: "",
      approvedBy: "",
      items: [],
    };
  }

  if (report.id === "accounts-payable-accounts-payable-voucher") {
    return {
      ...data,
      companyName: "",
      companyAddress: "",
      companyTin: "",
      companyWebsite: "",
      companyContactLine: "",
      logoImageUrl: "",
      reportTitle: "ACCOUNTS PAYABLE VOUCHER",
      documentSubtitle: "",
      documentNo: "",
      documentDate: "",
      dueDate: "",
      status: "",
      partyName: "",
      address: "",
      contactPerson: "",
      contactNo: "",
      termsOfPayment: "",
      currency: "",
      exchangeRate: "",
      payableAccount: "",
      projectName: "",
      costCenter: "",
      amountInWords: "",
      totalGrossWithCurrency: "",
      totalNetWithCurrency: "",
      totalVatWithCurrency: "",
      totalEwtWithCurrency: "",
      totalAmountWithCurrency: "",
      preparedBy: "",
      verifiedBy: "",
      approvedBy: "",
      referenceCodeImage: "",
      remarks: "",
      generatedAt: "",
      items: [],
      accountingEntries: [],
    };
  }

  return {
    ...data,
    documentNo: isDisbursementVoucher ? data.documentNo : isPettyCashVoucher ? "PCV-000001" : `${report.documentPrefix}-2026-0001`,
    documentDate: isPettyCashVoucher
      ? new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Manila",
          month: "2-digit",
          day: "2-digit",
          year: "numeric",
        }).format(new Date())
      : data.documentDate,
    reportTitle: isDisbursementVoucher ? data.reportTitle : report.reportTitle.toUpperCase(),
    verifiedBy: isPettyCashVoucher ? "" : data.verifiedBy,
    approvedBy: isPettyCashVoucher ? "" : data.approvedBy,
    partyName: isReceiptReport ? "Sample Customer" : isPettyCash ? "Sample Payee" : data.partyName,
    address: isReceiptReport ? "123 Sample Street, Sample City" : "",
    tin: isReceiptReport ? "000-000-000-000" : "",
    businessStyle: isReceiptReport ? "Retail" : "",
    amountInWords: isReceiptReport ? "ONE THOUSAND PESOS ONLY" : isPettyCashVoucher ? "Four Hundred Forty-Six Pesos and 43/100 Only" : data.amountInWords,
    ...(isPettyCashVoucher ? {
      companyLogo: "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=",
      companyAddress: "Address 123 Sample Street, Sample City",
      vatRegTin: "VAT REG TIN: 000-000-000-000",
      telephoneNo: "Tel: 000-000-0000",
      companyEmail: "Email: accounts@example.com",
      companyWebsite: "www.example.com",
      responsibilityCenter: "Finance and Administration",
      projectName: "Office Operations",
      remarks: "Office supplies and operating expenses",
      currency: "PHP",
      exchangeRate: "1.0000",
      generatedAt: new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Manila",
        month: "long",
        day: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date()),
      totalGrossAmount: "₱500.00",
      totalNetAmount: "₱446.43",
      totalVatAmount: "₱53.57",
      totalEwtAmount: "₱0.00",
    } : {}),
    purpose: isReceiptReport ? "invoice payment" : data.purpose,
    remarks: isPettyCash ? "Sample petty cash expense" : "",
    pettyCashFund: isPettyCash ? (report.moduleCode === "RF" || report.moduleCode === "RFR" ? "Revolving Fund - Main" : "Petty Cash Fund - Main") : "",
    status: isPettyCash ? "Posted" : "",
    employeeCode: isCashAdvance ? "EMP-00015" : "",
    department: isCashAdvance ? "Sales and Marketing" : "",
    position: isCashAdvance ? "Sales Executive" : "",
    liquidationDate: isCashAdvance ? "October 7, 2026" : "",
    projectCode: isCashAdvance ? "PRJ-2026-001" : "",
    projectName: isCashAdvance ? "Client Meeting - Cebu" : "",
    accountTitle: isCashAdvance ? "Cash Advance - Employees" : isSupplierAdvance ? "Advances to Suppliers" : "",
    costCenter: isCashAdvance ? "Sales and Marketing" : "",
    terms: isCashAdvance ? "Official receipts are required. Liquidate by the required date." : "",
    receivedBy: isCashAdvance ? "Juan Dela Cruz" : "",
    attachments: isCashAdvance ? "Itinerary / Quotation, Booking Confirmation" : "",
    partyCode: isSupplierAdvance ? "SUP-0001" : "",
    paymentType: isRequestForPayment ? "Bank Transfer" : "",
    dateNeeded: isRequestForPayment ? "October 7, 2026" : "",
    poReference: isSupplierAdvance ? "PO-2026-0001" : "",
    totalPoAmount: isSupplierAdvance ? "₱100,000.00" : "",
    advancePaymentType: isSupplierAdvance ? "Percentage" : "",
    advancePaymentPercentage: isSupplierAdvance ? "30%" : "",
    totalAmount: isCashAdvance ? "₱17,500.00" : isSupplierAdvance ? "₱30,000.00" : formatCurrency(data.totalAmount),
    totalCredit: formatCurrency(data.totalCredit),
    items: data.items.map((item) => ({
      ...item,
      ...(isPettyCash ? {
        date: "09/22/2026",
        pettyCashNo: report.moduleCode === "RFR" ? "RF-000001" : "PCV-000001",
        supplierName: "Sample Payee",
        disbursementType: "Expense",
        particulars: "Sample petty cash expense",
        grossAmount: "330.00",
        netAmount: "294.64",
        vatType: "V3",
        vatAmount: "35.36",
        ewtCode: "WC120",
        ewtAmount: "5.89",
      } : {}),
      ...(isPettyCashVoucher ? {
        account: "Office Supplies Expense",
        lineNo: 1,
        supplierName: "Sample Payee",
        particulars: "Office supplies",
        grossAmount: "500.00",
        vatType: "Services (12%)",
        vatRate: "12.00%",
        vatAmount: "53.57",
        ewtCode: "WC 120",
        ewtRate: "0.00%",
        ewtAmount: "0.00",
        netAmount: "446.43",
      } : {}),
      ...(isCashAdvance ? {
        expenseCategory: "Travel Expense",
        particulars: "Round trip airfare (MNL-Cebu-MNL)",
        dateNeeded: "09/24/2026",
        amount: "8,500.00",
        remarks: "Client meeting",
      } : {}),
      ...(isRequestForPayment ? {
        date: "09/24/2026",
        refType: "PO",
        refNumber: "PO-2026-0001",
        particulars: "Supplier invoice payment",
        costCenter: "Operations",
      } : {}),
      amount: isCashAdvance ? "8,500.00" : formatMoneyCellValue(item.amount),
      credit: formatMoneyCellValue(item.credit),
      debit: formatMoneyCellValue(item.debit),
      unitCost: formatMoneyCellValue(item.unitCost),
    })),
  };
}

function formatMoneyCellValue(value: number | string | undefined) {
  return typeof value === "number" ? formatCurrency(value) : value;
}

export function isSavedLayout(value: unknown): value is CustomizeReportLayout {
  return (
    typeof value === "object" &&
    value !== null &&
    Array.isArray((value as CustomizeReportLayout).fields) &&
    Array.isArray((value as CustomizeReportLayout).lines)
  );
}

export function getPageSetup(
  format: CustomizeReportPaperFormat,
  orientation: CustomizeReportPageSetup["orientation"],
): CustomizeReportPageSetup {
  const paperSize = CustomizeReportPaperSizes[format];

  return {
    format,
    orientation,
    width: orientation === "landscape" ? paperSize.height : paperSize.width,
    height: orientation === "landscape" ? paperSize.width : paperSize.height,
    applyTo: "whole-document",
    firstPageSource: "Default tray",
    footerHeight: 96,
    headerHeight: 104,
    otherPagesSource: "Default tray",
    showSectionGuides: true,
  };
}

function getFieldVerticalAlignmentCss(field: CustomizeReportField) {
  if (!field.verticalAlign) return "";
  const alignment = field.verticalAlign === "top" ? "flex-start" : field.verticalAlign === "bottom" ? "flex-end" : "center";
  return `display:flex;flex-direction:column;justify-content:${alignment};text-align:${field.align};overflow-wrap:anywhere;`;
}

export function buildReportTemplate(
  fields: CustomizeReportField[],
  lines: CustomizeReportLine[],
  pageSetup: CustomizeReportPageSetup,
  tableSetup: CustomizeReportTableSetup,
  afterItemsHtml = "",
  topSpacing = 0,
) {
  const visibleColumns = tableSetup.columns.filter((column) => column.visible);
  const isPurchaseRequestLayout = fields.some((field) => field.id === "pr-logo");
  // Receipt layouts (OR/CR/AR/PVR) also have a "purpose" field, printed on a line without the boxed style.
  const isReceiptLayout = fields.some((field) => field.id === "receipt-left-title");
  const pdfFooterReservedHeight = 22;
  const tableBorderCss = getTableBorderCss(tableSetup);
  const repeatedHeaderFields = fields.filter((field) => field.visible && field.repeatOnEveryPage);
  const repeatedHeaderLines = lines.filter((line) => line.visible && line.repeatOnEveryPage);
  const endFields = fields.filter((field) => field.visible && field.atEndOfReport);
  const endLines = lines.filter((line) => line.visible && line.atEndOfReport);
  const endSectionMarginTop = fields.some((field) => field.id === "pcr-amount-words-label")
    ? 10
    : fields.some((field) => field.id === "pcv-no-label") && (endFields.length || endLines.length)
      ? Math.max(16, Math.min(...endFields.map((field) => field.y), ...endLines.map((line) => line.y))
        - tableSetup.y - tableSetup.rowHeight * (tableSetup.previewRows + Number(tableSetup.showHeader) + Number(Boolean(tableSetup.footerRow))))
      : 0;
  const hasRepeatedHeader = repeatedHeaderFields.length > 0 || repeatedHeaderLines.length > 0;
  const headerHeight = hasRepeatedHeader ? (pageSetup.headerHeight ?? 104) : 0;
  // Designer coordinates include the header; PDF body coordinates start below it.
  const printablePageHeight = Math.max(1, pageSetup.height - headerHeight - pdfFooterReservedHeight - topSpacing);
  const endTop =
    endFields.length || endLines.length ? Math.min(...endFields.map((field) => field.y), ...endLines.map((line) => line.y)) : 0;
  const endBottom =
    endFields.length || endLines.length
      ? Math.max(
          ...endFields.map((field) => field.y + field.height),
          ...endLines.map((line) => line.y + (line.orientation === "vertical" ? line.length : line.thickness)),
        )
      : 0;
  const endSectionHeight = Math.max(1, endBottom - endTop);
  const positionedFields = fields
    .filter((field) => field.visible && !field.repeatOnEveryPage && !field.atEndOfReport)
    .map((field) => {
      if (field.id === "pr-barcode") {
        return `
				<img class="report-code" src="{{referenceCodeImage}}" alt="${escapeHtml(field.label)}" style="left:${field.x}px;top:${field.y - headerHeight}px;width:${field.width}px;height:${field.height}px;z-index:${field.zIndex ?? 1};" />`;
      }

      if (field.type === "image") {
        return `
				${field.src || field.binding ? `<img class="report-image" src="${field.src || `{{${field.binding}}}`}" alt="${escapeHtml(field.label)}" style="left:${field.x}px;top:${field.y - headerHeight}px;width:${field.width}px;height:${field.height}px;z-index:${field.zIndex ?? 1};" />` : ""}
			`;
      }

      const content = field.value !== undefined ? escapeHtml(field.value) : `{{${field.binding}}}`;

      const fieldClass =
        field.id === "status"
          ? " pr-status-field"
          : field.id === "purpose" && !isReceiptLayout
            ? " pr-purpose-field"
            : ["pr-prepared-label", "pr-reviewed-label", "pr-approved-label", "pr-reference-label"].includes(field.id)
              ? " pr-signature-heading"
              : "";

      return `
				<div class="report-field${fieldClass}" style="left:${field.x}px;top:${field.y - headerHeight}px;width:${field.width}px;height:${field.height}px;font-family:${field.fontFamily || DefaultFontFamily};font-size:${field.fontSize}px;${field.lineHeight ? `line-height:${field.lineHeight}px;` : ""}color:${field.color || DefaultFieldColor};background:${field.backgroundColor || "transparent"};text-align:${field.align};justify-content:${field.align === "center" ? "center" : field.align === "right" ? "flex-end" : "flex-start"};font-weight:${field.bold ? 700 : 400};font-style:${field.italic ? "italic" : "normal"};text-decoration:${field.underline ? "underline" : "none"};${getFieldVerticalAlignmentCss(field)}z-index:${field.zIndex ?? 1};">${content}</div>`;
    })
    .join("");
  const tableHeaderCells = visibleColumns
    .map(
      (column) =>
        `<th style="width:${column.width}px;text-align:${column.headerAlign || tableSetup.headerAlign || column.align};">${escapeHtml(column.label)}</th>`,
    )
    .join("");
  const tableBodyCells = visibleColumns
    .map((column) => {
      const numericClass = column.align === "right" ? ` class="number"` : "";
      return `<td${numericClass} style="width:${column.width}px;text-align:${column.align};">{{${column.key}}}</td>`;
    })
    .join("");
  const tableFooter = tableSetup.footerRow
    ? `<tr class="items-table-total" style="background:${tableSetup.footerRow.backgroundColor || "#e8f6fc"};">${visibleColumns.map((column, index) => {
        if (index === 0) return `<td colspan="${Math.min(tableSetup.footerRow!.labelColSpan, visibleColumns.length)}" style="text-align:${tableSetup.footerRow!.labelAlign || "right"};font-weight:700;">${escapeHtml(tableSetup.footerRow!.label)}</td>`;
        if (index < tableSetup.footerRow!.labelColSpan) return "";
        const value = tableSetup.footerRow!.cells[column.key];
        return `<td style="width:${column.width}px;text-align:${column.align};font-weight:700;">${value ? `{{${value}}}` : ""}</td>`;
      }).join("")}</tr>`
    : "";
  const positionedLines = lines
    .filter((line) => line.visible && !line.repeatOnEveryPage && !line.atEndOfReport)
    .map((line) => {
      const width = line.orientation === "horizontal" ? line.length : line.thickness;
      const height = line.orientation === "horizontal" ? line.thickness : line.length;

      return `
				<div class="report-line" style="left:${line.x}px;top:${line.y - headerHeight}px;width:${width}px;height:${height}px;background:${line.color};z-index:${line.zIndex ?? 1};"></div>`;
    })
    .join("");
  const pageHeaderFields = repeatedHeaderFields
    .map((field) => {
      if (field.type === "image") {
        const src = field.src || (field.binding ? `{{${field.binding}}}` : "");
        return src
          ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(field.label)}" style="position:absolute;left:${field.x}px;top:${field.y}px;width:${field.width}px;height:${field.height}px;object-fit:contain;" />`
          : "";
      }

      const content = field.value !== undefined ? escapeHtml(field.value) : `{{${field.binding}}}`;
      return `<div style="position:absolute;left:${field.x}px;top:${field.y}px;width:${field.width}px;height:${field.height}px;overflow:hidden;white-space:pre-wrap;${getFieldVerticalAlignmentCss(field)}line-height:1.25;font-family:${field.fontFamily || DefaultFontFamily};font-size:${field.fontSize}px;${field.lineHeight ? `line-height:${field.lineHeight}px;` : ""}color:${field.color || DefaultFieldColor};background:${field.backgroundColor || "transparent"};text-align:${field.align};font-weight:${field.bold ? 700 : 400};font-style:${field.italic ? "italic" : "normal"};text-decoration:${field.underline ? "underline" : "none"};">${content}</div>`;
    })
    .join("");
  const pageHeaderLines = repeatedHeaderLines
    .map((line) => {
      const width = line.orientation === "horizontal" ? line.length : line.thickness;
      const height = line.orientation === "horizontal" ? line.thickness : line.length;
      return `<div style="position:absolute;left:${line.x}px;top:${line.y}px;width:${width}px;height:${height}px;background:${line.color};"></div>`;
    })
    .join("");
  const endSectionFields = endFields
    .map((field) => {
      if (field.id === "pr-barcode") {
        return `<img class="report-code" src="{{referenceCodeImage}}" alt="${escapeHtml(field.label)}" style="left:${field.x}px;top:${field.y - endTop}px;width:${field.width}px;height:${field.height}px;z-index:${field.zIndex ?? 1};" />`;
      }

      if (field.type === "image") {
        const src = field.src || (field.binding ? `{{${field.binding}}}` : "");
        return src
          ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(field.label)}" style="position:absolute;left:${field.x}px;top:${field.y - endTop}px;width:${field.width}px;height:${field.height}px;object-fit:contain;" />`
          : "";
      }

      const content = field.value !== undefined ? escapeHtml(field.value) : `{{${field.binding}}}`;
      const isPurchaseRequestHeading = ["pr-prepared-label", "pr-reviewed-label", "pr-approved-label", "pr-reference-label"].includes(field.id);
      const alignment = field.verticalAlign === "top" ? "flex-start" : field.verticalAlign === "bottom" ? "flex-end" :
        isPurchaseRequestLayout && !isPurchaseRequestHeading ? "flex-start" : "center";
      const padding = isPurchaseRequestLayout && field.id === "purpose" ? "padding:7px 10px;" :
        isPurchaseRequestHeading ? "padding:0 9px;" : "";
      return `<div style="position:absolute;left:${field.x}px;top:${field.y - endTop}px;width:${field.width}px;height:${field.height}px;display:flex;flex-direction:column;justify-content:${alignment};text-align:${field.align};overflow:hidden;overflow-wrap:anywhere;white-space:pre-wrap;line-height:1.2;font-family:${field.fontFamily || DefaultFontFamily};font-size:${field.fontSize}px;${field.lineHeight ? `line-height:${field.lineHeight}px;` : ""}color:${field.color || DefaultFieldColor};background:${field.backgroundColor || "transparent"};${padding}font-weight:${field.bold ? 700 : 400};font-style:${field.italic ? "italic" : "normal"};text-decoration:${field.underline ? "underline" : "none"};">${content}</div>`;
    })
    .join("");
  const endSectionLines = endLines
    .map((line) => {
      const width = line.orientation === "horizontal" ? line.length : line.thickness;
      const height = line.orientation === "horizontal" ? line.thickness : line.length;
      return `<div style="position:absolute;left:${line.x}px;top:${line.y - endTop}px;width:${width}px;height:${height}px;background:${line.color};"></div>`;
    })
    .join("");

  // Browser printing repeats the outer table header. The PDF API extracts that
  // header and its margin override, then reserves the same space in Chrome.
  return `<!doctype html>
<html>
<head>
	<meta charset="utf-8" />
	<style>
		@page { size: ${pageSetup.width}px ${pageSetup.height}px; margin: ${headerHeight}px 0 ${pdfFooterReservedHeight}px; }
		* { box-sizing: border-box; }
		body { margin: 0; padding-top: ${topSpacing}px; font-family: Arial, Helvetica, sans-serif; color: #0f172a; background: #fff; }
		.report-document { width: ${pageSetup.width}px; margin-left: auto; margin-right: auto; border-collapse: collapse; border-spacing: 0; table-layout: fixed; }
		.report-document > thead { display: table-header-group; }
		.report-document > thead > tr > td, .report-document > tbody > tr > td { padding: 0; vertical-align: top; }
		.report-page { position: relative; width: ${pageSetup.width}px; min-height: ${printablePageHeight}px; overflow: visible; background: #fff; }
		.report-field { position: absolute; overflow: hidden; line-height: 1.25; white-space: pre-wrap; }
		.pr-status-field { display: flex; align-items: center; }
		.pr-purpose-field { border: ${isPurchaseRequestLayout ? "0" : "1px solid #cbd5e1"}; padding: 7px 10px; }
		.pr-signature-heading { display: flex; align-items: center; padding: 0 9px; }
		.report-image { position: absolute; object-fit: contain; }
		.report-page img[src=""] { display: none; }
		.report-code { position: absolute; object-fit: contain; }
		.report-line { position: absolute; }
		.report-end-section { position: relative; width: ${pageSetup.width}px; height: ${endSectionHeight}px; margin-top: ${endSectionMarginTop}px; break-inside: avoid; page-break-inside: avoid; }
		.items-table-anchor { height: ${Math.max(0, tableSetup.y - headerHeight)}px; }
		.items-table { position: relative; margin-left: ${tableSetup.x}px; width: ${tableSetup.width}px; border-collapse: separate; border-spacing: 0; break-inside: auto; page-break-inside: auto; font-family: ${tableSetup.fontFamily || DefaultFontFamily}; font-size: ${tableSetup.fontSize}px; color: ${tableSetup.color || DefaultFieldColor}; font-style: ${tableSetup.italic ? "italic" : "normal"}; font-weight: ${tableSetup.bold ? 700 : 400}; text-decoration: ${tableSetup.underline ? "underline" : "none"}; }
		.items-table thead { display: table-header-group; }
		.items-table tbody { display: table-row-group; }
		.items-table tr { break-inside: avoid; page-break-inside: avoid; }
		.items-table th { background: ${tableSetup.headerBackgroundColor || "#f8fafc"}; color: ${tableSetup.headerColor || tableSetup.color || DefaultFieldColor}; height: ${tableSetup.rowHeight}px; padding: 0 ${tableSetup.cellPaddingX ?? tableSetup.cellPadding ?? 8}px; font-weight: ${tableSetup.bold ? 700 : 600}; }
		.items-table td { height: ${tableSetup.rowHeight}px; padding: 0 ${tableSetup.cellPaddingX ?? tableSetup.cellPadding ?? 8}px; vertical-align: ${tableSetup.verticalAlign ?? "middle"}; white-space: pre-wrap; overflow-wrap: anywhere; }
		.items-table-total td { height: ${tableSetup.rowHeight}px; padding: 0 ${tableSetup.cellPaddingX ?? tableSetup.cellPadding ?? 8}px; }
		.items-table .number { text-align: right; }
		${tableBorderCss}
		.signature-line { position: absolute; bottom: 94px; width: 220px; border-top: 1px solid #334155; }
		.signature-line.left { left: 42px; }
		.signature-line.right { right: 68px; }
	</style>
</head>
<body>
	<table class="report-document" role="presentation">
	${hasRepeatedHeader ? `<thead><tr><td><!--CUSTOMIZE_REPORT_REPEAT_HEADER_START height="${headerHeight}"--><style>@media print { @page { margin-top: 0; } }</style><div class="report-header" style="position:relative;z-index:3;width:${pageSetup.width}px;height:${headerHeight}px;font-family:Arial,Helvetica,sans-serif;color:#0f172a;background:#fff;">${pageHeaderLines}${pageHeaderFields}</div><!--CUSTOMIZE_REPORT_REPEAT_HEADER_END--></td></tr></thead>` : ""}
	<tbody><tr class="report-content-row"><td>
	<div class="report-page">
		${positionedLines}
		${positionedFields}
		<div class="items-table-anchor"></div>
		<table class="items-table">
			${
        tableSetup.showHeader
          ? `<thead>
				<tr>
					${tableHeaderCells}
				</tr>
			</thead>`
          : ""
      }
			<tbody>
				{{#each items}}
					<tr>
						${tableBodyCells}
					</tr>
				{{/each}}
				${tableFooter}
			</tbody>
		</table>
		${afterItemsHtml}
		${endFields.length || endLines.length ? `<div class="report-end-section">${endSectionLines}${endSectionFields}</div>` : ""}
	</div>
	</td></tr></tbody>
	</table>
</body>
</html>`;
}

export function renderCustomizeReportPreviewHtml(template: string, data: Record<string, unknown>) {
  const itemsPattern = /{{#each items}}([\s\S]*?){{\/each}}/g;
  const itemTemplate = template.match(itemsPattern)?.[0]?.replace(/^{{#each items}}|{{\/each}}$/g, "") ?? "";
  const items = Array.isArray(data.items) ? data.items : [];
  const rows = items
    .filter((item): item is Record<string, unknown> => item !== null && typeof item === "object" && !Array.isArray(item))
    .map((item) => itemTemplate.replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeHtml(String(item[key.trim()] ?? ""))))
    .join("");
  const rendered = template
    .replace(itemsPattern, rows)
    .replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeHtml(String(data[key.trim()] ?? "")));

  return rendered.replace(
    "</head>",
    `<style>
      html, body { min-width: 100%; background: #f8fafc; }
      .report-document { margin-left: auto; margin-right: auto; }
    </style></head>`,
  );
}

function getTableBorderCss(tableSetup: CustomizeReportTableSetup) {
  const borderSetup = getTableBorderSetup(tableSetup);
  const borderColor = tableSetup.borderColor || "#cbd5e1";
  const insideBorderColor = tableSetup.borderColor || "#e2e8f0";
  const borderRules = [
    borderSetup.left ? `.items-table tr > *:first-child { border-left: 1px solid ${borderColor}; }` : "",
    borderSetup.right ? `.items-table tr > *:last-child { border-right: 1px solid ${borderColor}; }` : "",
    borderSetup.insideVertical ? `.items-table tr > *:not(:last-child) { border-right: 1px solid ${borderColor}; }` : "",
    borderSetup.bottom ? `.items-table tbody tr:last-child > * { border-bottom: 1px solid ${borderColor}; }` : "",
    borderSetup.bottom ? `.items-table tfoot tr:last-child > * { border-bottom: 1px solid ${borderColor}; }` : "",
    borderSetup.insideHorizontal ? `.items-table tbody tr:not(:last-child) > * { border-bottom: 1px solid ${insideBorderColor}; }` : "",
  ];

  if (tableSetup.showHeader) {
    borderRules.push(
      borderSetup.top ? `.items-table thead tr:first-child > * { border-top: 1px solid ${borderColor}; }` : "",
      (tableSetup.headerBottomBorder ?? borderSetup.insideHorizontal)
        ? `.items-table thead tr:last-child > * { border-bottom: 1px solid ${borderColor}; }`
        : "",
    );
  } else {
    borderRules.push(borderSetup.top ? `.items-table tbody tr:first-child > * { border-top: 1px solid ${borderColor}; }` : "");
  }

  return borderRules.filter(Boolean).join("\n\t\t");
}
