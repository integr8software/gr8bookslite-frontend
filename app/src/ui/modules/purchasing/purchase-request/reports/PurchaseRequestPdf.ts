import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import toast from "react-hot-toast";
import {
  CustomizeReportModuleOptions,
  getDefaultCustomizeReportLayout,
  getPurchaseRequestCustomizeReportTableSetup,
  migratePurchaseRequestCustomizeReportFields,
} from "@/app/src/data/modules/system-administration/customized-reports/CustomizeReportData";
import { RenderCustomizeReportPdf } from "@/app/src/services/modules/system-administration/customized-reports/CustomizeReportPdfService";
import type { Content, TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import {
  formatPurchaseRequestDate,
  formatPurchaseRequestCurrency,
  formatPurchaseRequestMoney,
  getPurchaseRequestItemAmount,
  getPurchaseRequestTotal,
} from "@/app/src/data/modules/purchasing/purchase-request/PurchaseRequestData";
import { FormatTinNumber } from "@/app/src/data/shared/tax/TaxData";
import type { PurchaseRequestItem, PurchaseRequestRecord } from "@/app/src/types/modules/purchasing/purchase-request/PurchaseRequestTypes";
import type { CustomizeReportLayout } from "@/app/src/types/modules/system-administration/customized-reports/CustomizeReportTypes";
import { createReportPdfCompanyHeader } from "@/app/src/ui/shared/reports/ReportPdfCompanyHeader";
import { createCustomizeReportCodeDataUrl } from "@/app/src/ui/modules/system-administration/customized-reports/utils/CustomizeReportCodeUtils";
import {
  buildReportTemplate,
  getMarginSetupWithDefaults,
  getPageSetupWithDefaults,
  getReportStorageKey,
  isSavedLayout,
} from "@/app/src/ui/modules/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

pdfMake.addVirtualFileSystem(pdfFonts);

export function openPurchaseRequestPdf(record: PurchaseRequestRecord) {
  pdfMake.createPdf(createPurchaseRequestPdfDefinition(record)).open();
}

/**
 * Opens the purchase request using the layout saved in Customize Reports.
 * The normal pdfmake report remains available through openPurchaseRequestPdf
 * for callers that explicitly need the legacy layout.
 */
export async function openPurchaseRequestCustomizedReportPdf(record: PurchaseRequestRecord) {
  const report = CustomizeReportModuleOptions.find((option) => option.id === "purchasing-purchase-request");

  if (!report) {
    openPurchaseRequestPdf(record);
    return;
  }

  const previewWindow = window.open("", "_blank");

  try {
    const layout = getPurchaseRequestCustomizeReportLayout(record.items.length);
    const pageSetup = getPageSetupWithDefaults(layout.pageSetup);
    const template = buildPurchaseRequestReportTemplate(layout);
    const pdfBlob = await RenderCustomizeReportPdf({
      template,
      data: createPurchaseRequestCustomizeReportData(record, getPurchaseRequestCodeFormat(layout)),
      fileName: `${report.documentPrefix}-${record.transNo}-custom-report`,
      page: {
        format: pageSetup.format,
        height: pageSetup.height,
        landscape: pageSetup.orientation === "landscape",
        width: pageSetup.width,
      },
    });
    const pdfUrl = URL.createObjectURL(pdfBlob);

    if (previewWindow) {
      previewWindow.location.href = pdfUrl;
    } else {
      window.location.href = pdfUrl;
    }
  } catch (error) {
    previewWindow?.close();
    toast.error(error instanceof Error ? error.message : "Unable to generate customized purchase request preview.");
  }
}

export function createPurchaseRequestCustomizeReportPreviewHtml(record: PurchaseRequestRecord) {
  const layout = getPurchaseRequestCustomizeReportLayout(record.items.length);
  const pageSetup = getPageSetupWithDefaults(layout.pageSetup);
  const template = buildPurchaseRequestReportTemplate(layout);
  const data = createPurchaseRequestCustomizeReportData(record, getPurchaseRequestCodeFormat(layout));
  const itemsPattern = /{{#each items}}([\s\S]*?){{\/each}}/g;
  const itemTemplate = template.match(itemsPattern)?.[0]?.replace(/^{{#each items}}|{{\/each}}$/g, "") ?? "";
  const rows = data.items
    .map((item) =>
      itemTemplate.replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeCustomizeReportValue(item[key.trim() as keyof typeof item])),
    )
    .join("");

  const previewHtml = template
    .replace(itemsPattern, rows)
    .replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeCustomizeReportValue(data[key.trim() as keyof typeof data]));

  return previewHtml.replace("</head>", "<style>.report-page { margin-inline: auto; }</style></head>");
}

function getPurchaseRequestCustomizeReportLayout(itemCount: number) {
  const reportId = "purchasing-purchase-request";
  const defaultLayout = getDefaultCustomizeReportLayout(reportId);
  const storedLayout = window.localStorage.getItem(getReportStorageKey(reportId));

  if (storedLayout) {
    try {
      const parsedLayout: unknown = JSON.parse(storedLayout);

      if (isSavedLayout(parsedLayout)) {
        const savedFieldIds = new Set(parsedLayout.fields.map((field) => field.id));
        const newDefaultFields = defaultLayout.fields.filter((field) => field.id === "vatRegTin" && !savedFieldIds.has(field.id));
        const savedLineIds = new Set(parsedLayout.lines.map((line) => line.id));
        const newDefaultLines = defaultLayout.lines.filter(
          (line) =>
            (line.id === "pr-signature-outer-left" ||
              line.id === "pr-signature-outer-right") &&
            !savedLineIds.has(line.id),
        );

        return compactPurchaseRequestLayout({
          ...parsedLayout,
          lines: [...parsedLayout.lines, ...newDefaultLines],
          fields: migratePurchaseRequestCustomizeReportFields([
            ...parsedLayout.fields.filter((field) => !isPurchaseRequestTableSummaryField(field.id)),
            ...newDefaultFields,
          ]),
          marginSetup: getMarginSetupWithDefaults(parsedLayout.marginSetup),
        }, itemCount);
      }
    } catch {
      window.localStorage.removeItem(getReportStorageKey(reportId));
    }
  }

  return compactPurchaseRequestLayout(
    {
      ...defaultLayout,
      fields: migratePurchaseRequestCustomizeReportFields(
        defaultLayout.fields.filter((field) => !isPurchaseRequestTableSummaryField(field.id)),
      ),
    },
    itemCount,
  );
}

function compactPurchaseRequestLayout(layout: CustomizeReportLayout, itemCount: number): CustomizeReportLayout {
  const tableSetup = getPurchaseRequestCustomizeReportTableSetup(layout.tableSetup);
  const reservedRows = Math.max(0, tableSetup.previewRows);
  const postTableGap = 24;
  const rowOffset = (itemCount - reservedRows) * tableSetup.rowHeight + postTableGap;

  if (rowOffset === 0) {
    return layout;
  }

  const reservedTableBottom = tableSetup.y + tableSetup.rowHeight * (reservedRows + (tableSetup.showHeader ? 1 : 0));

  return {
    ...layout,
    tableSetup,
    fields: layout.fields.map((field) => (field.y >= reservedTableBottom ? { ...field, y: field.y + rowOffset } : field)),
    lines: layout.lines.map((line) => {
      if (line.id.startsWith("pr-page-border-") || line.y < reservedTableBottom) {
        return line;
      }

      return { ...line, y: line.y + rowOffset };
    }),
  };
}

function isPurchaseRequestTableSummaryField(fieldId: string) {
  return ["pr-nothing-follows", "pr-total-label", "totalAmount"].includes(fieldId);
}

function getPurchaseRequestCodeFormat(layout: CustomizeReportLayout) {
  return layout.fields.find((field) => field.id === "pr-barcode")?.codeFormat || "barcode";
}

function buildPurchaseRequestReportTemplate(layout: CustomizeReportLayout) {
  const tableSetup = getPurchaseRequestCustomizeReportTableSetup(layout.tableSetup);
  const template = buildReportTemplate(layout.fields, layout.lines, getPageSetupWithDefaults(layout.pageSetup), tableSetup);
  const leftSummaryColumns = new Set(["lineNo", "itemCode", "description", "uom", "qty"]);
  const visibleColumns = tableSetup.columns.filter((column) => column.visible);
  const mergedColumnCount = visibleColumns.filter((column) => leftSummaryColumns.has(column.key)).length;
  const summaryCells = [
    `<td class="pr-table-summary-label" colspan="${Math.max(1, mergedColumnCount)}">*** Nothing Follows ***</td>`,
    ...visibleColumns
      .filter((column) => !leftSummaryColumns.has(column.key))
      .map((column) => {
        if (column.key === "unitCost") {
          return '<td class="pr-table-total-label">TOTAL</td>';
        }

        if (column.key === "amount") {
          return '<td class="pr-table-total-amount">{{tableTotalAmount}}</td>';
        }

        return "<td></td>";
      }),
  ].join("");

  return template
    .replace(
      "</head>",
      `<style>
        .pr-table-summary-row td { height:${tableSetup.rowHeight}px; padding:0 8px; background:#eef3fb; border-top:1px solid #cbd5e1; border-bottom:1px solid #cbd5e1; font-weight:700; }
        .pr-table-total-label { color:#12305f; text-align:right; }
        .pr-table-total-amount { color:#12305f; font-size:13px; text-align:right; }
      </style></head>`,
    )
    .replace("</tbody>", `</tbody><tfoot><tr class="pr-table-summary-row">${summaryCells}</tr></tfoot>`);
}

function createPurchaseRequestCustomizeReportData(record: PurchaseRequestRecord, codeFormat: "barcode" | "qrcode") {
  const totalAmount = getPurchaseRequestTotal(record);

  return {
    companyName: record.companyName,
    vatRegTin: FormatTinNumber(record.vatRegTin),
    companyTinLine: record.vatRegTin ? `TIN: ${FormatTinNumber(record.vatRegTin)}` : "",
    companyAddress: record.companyAddress,
    telephoneNo: record.telephoneNo,
    companyWebsite: record.companyWebsite || "",
    companyContactLine: [record.telephoneNo, record.companyWebsite].filter(Boolean).join("  |  "),
    reportTitle: "PURCHASE REQUEST",
    logoImageUrl: record.logoImageUrl,
    documentNo: record.transNo,
    documentDate: formatPurchaseRequestLongDate(record.prDate),
    status: record.status,
    requestedBy: record.preparedBy,
    department: record.responsibilityCenter || record.forDepartment,
    project: record.projectName || record.projectCode || "—",
    purchaseType: record.purchaseType,
    supplier: record.vceName || record.vceCode,
    requiredDate: "—",
    currencyDetails: `${record.currency || "—"}      EXCHANGE RATE: ${record.exchangeRate.toFixed(4)}`,
    partyName: record.vceName || record.vceCode,
    purpose: record.forDepartment,
    warehouse: record.projectName,
    preparedBy: record.preparedBy,
    preparedByRole: record.preparedByLabel,
    reviewedBy: "—",
    reviewedByRole: "",
    verifiedBy: "",
    approvedBy: record.approvedBy,
    approvedByRole: record.approvedByLabel,
    barcodeText: record.transNo,
    referenceCodeImage: createCustomizeReportCodeDataUrl(codeFormat, record.transNo),
    totalAmount: formatPurchaseRequestCurrency(totalAmount),
    tableTotalAmount: formatPurchaseRequestMoney(totalAmount, record.currency),
    totalCredit: "",
    items: record.items.map((item, index) => ({
      // Keep the generic customized-report bindings populated so the
      // default layout also displays real Purchase Request lines.
      account: item.itemCode,
      lineNo: String(index + 1),
      payee: record.vceName || record.vceCode,
      particulars: item.description,
      costCenter: item.responsibilityCenter || record.responsibilityCenter,
      debit: formatPurchaseRequestCurrency(getPurchaseRequestItemAmount(item)),
      credit: "",
      itemCode: item.itemCode,
      barcode: item.barcode,
      description: item.description,
      qty: formatPurchaseRequestQuantity(item.quantity),
      quantity: formatPurchaseRequestQuantity(item.quantity),
      uom: item.uom,
      unitCost: formatPurchaseRequestCurrency(item.cost),
      cost: formatPurchaseRequestCurrency(item.cost),
      amount: formatPurchaseRequestCurrency(getPurchaseRequestItemAmount(item)),
      remarks: record.remarks,
    })),
  };
}

function formatPurchaseRequestLongDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return formatPurchaseRequestDate(value);
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function escapeCustomizeReportValue(value: unknown) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function createPurchaseRequestPdfDefinition(record: PurchaseRequestRecord): TDocumentDefinitions {
  return {
    pageSize: "A4",
    pageOrientation: "portrait",
    pageMargins: [28, 24, 28, 24],
    defaultStyle: {
      font: "Roboto",
      fontSize: 8,
      lineHeight: 1.1,
    },
    content: [
      {
        table: {
          widths: ["*"],
          body: [
            [createHeaderTable(record)],
            [createTitleRow(record)],
            ...(purchaseRequestReportHasSupplier(record) ? [[createSupplierRow(record)]] : []),
            [createForRow(record)],
            [createItemsTable(record)],
            [createApprovalTable(record)],
          ],
        },
        layout: outerLayout,
      },
    ],
  };
}

function createHeaderTable(record: PurchaseRequestRecord): TableCell {
  return createReportPdfCompanyHeader({
    address: record.companyAddress,
    companyName: record.companyName,
    logoImageSrc: record.logoImageUrl,
    telephoneNo: record.telephoneNo,
    vatRegTin: FormatTinNumber(record.vatRegTin),
  });
}

function createTitleRow(record: PurchaseRequestRecord): TableCell {
  return {
    table: {
      widths: ["*", 210],
      body: [
        [
          {
            text: "PURCHASE REQUEST",
            bold: true,
            fontSize: 18,
            margin: [6, 8, 0, 6],
          },
          {
            text: `Purchase Request Date: ${formatPurchaseRequestDate(record.prDate)}`,
            bold: true,
            alignment: "right",
            margin: [0, 13, 7, 0],
          },
        ],
      ],
    },
    layout: noBordersLayout,
  };
}

function createSupplierRow(record: PurchaseRequestRecord): TableCell {
  return {
    text: [
      { text: "Supplier: ", bold: true },
      { text: record.vceName || record.vceCode, bold: true },
    ],
    margin: [3, 3, 3, 3],
  };
}

function createForRow(record: PurchaseRequestRecord): TableCell {
  return {
    text: [{ text: "FOR:", bold: true }, record.forDepartment ? { text: ` ${record.forDepartment}`, bold: true } : ""],
    margin: [3, 3, 3, 44],
  };
}

function createItemsTable(record: PurchaseRequestRecord): TableCell {
  const totalCost = getPurchaseRequestCostTotal(record);
  const totalQuantity = getPurchaseRequestQuantityTotal(record);
  const hasCost = purchaseRequestReportHasCost(record);
  const isServices = record.purchaseType?.toLowerCase() === "services";

  const headers: TableCell[] = isServices
    ? [
        headerCell("Description"),
        headerCell("Qty", "right"),
        ...(hasCost ? [headerCell("Cost", "right"), headerCell("Amount", "right")] : []),
      ]
    : [
        headerCell("ItemCode"),
        headerCell("BarCode"),
        headerCell("ItemName"),
        headerCell("UOM"),
        headerCell("Qty", "right"),
        ...(hasCost ? [headerCell("Cost", "right"), headerCell("Amount", "right")] : []),
      ];

  const totalColSpan = isServices ? 1 : 4;
  const emptyCellsCount = totalColSpan - 1;

  const body: TableCell[][] = [
    headers,
    ...record.items.map((item) => createItemRow(item, hasCost, isServices)),
    [
      {
        text: "Total :",
        bold: true,
        alignment: "right",
        colSpan: totalColSpan,
      },
      ...Array.from({ length: emptyCellsCount }, () => ({})),
      {
        text: formatPurchaseRequestQuantity(totalQuantity),
        bold: true,
        alignment: "right",
      },
      ...(hasCost
        ? [
            {
              text: formatPurchaseRequestCurrency(totalCost),
              bold: true,
              alignment: "right" as const,
            },
            {
              text: formatPurchaseRequestCurrency(getPurchaseRequestTotal(record)),
              bold: true,
              alignment: "right" as const,
            },
          ]
        : []),
    ],
  ];

  const widths = isServices ? (hasCost ? ["*", 60, 90, 100] : ["*", 60]) : hasCost ? [70, 70, "*", 44, 48, 76, 86] : [70, 70, "*", 44, 48];

  return {
    table: {
      headerRows: 1,
      widths,
      body,
    },
    layout: thinGridLayout,
  };
}

function createItemRow(item: PurchaseRequestItem, hasCost: boolean, isServices = false): TableCell[] {
  if (isServices) {
    return [
      bodyCell(item.description),
      bodyCell(formatPurchaseRequestQuantity(item.quantity), "right"),
      ...(hasCost
        ? [
            bodyCell(formatPurchaseRequestCurrency(item.cost), "right"),
            bodyCell(formatPurchaseRequestCurrency(getPurchaseRequestItemAmount(item)), "right"),
          ]
        : []),
    ];
  }

  return [
    bodyCell(item.itemCode),
    bodyCell(item.barcode),
    bodyCell(item.description),
    bodyCell(item.uom),
    bodyCell(formatPurchaseRequestQuantity(item.quantity), "right"),
    ...(hasCost
      ? [
          bodyCell(formatPurchaseRequestCurrency(item.cost), "right"),
          bodyCell(formatPurchaseRequestCurrency(getPurchaseRequestItemAmount(item)), "right"),
        ]
      : []),
  ];
}

function createApprovalTable(record: PurchaseRequestRecord): TableCell {
  return {
    table: {
      widths: ["*", "*", "*", 110],
      body: [
        [
          approvalCell(`${record.preparedByLabel || "Prepared by"}:`, record.preparedBy, record.preparedBySignatureImageUrl),
          approvalCell("Checked by:", ""),
          approvalCell(`${record.approvedByLabel || "Approved by"}:`, record.approvedBy, record.approvedBySignatureImageUrl),
          {
            stack: [
              { text: "PR NO.:", bold: true },
              {
                text: record.transNo,
                bold: true,
                fontSize: getPrNumberFontSize(record.transNo),
                alignment: "right",
                margin: [0, 14, 4, 0],
                noWrap: false,
              },
            ],
            margin: [3, 3, 3, 3],
          },
        ],
      ],
    },
    layout: approvalLayout,
  };
}

function approvalCell(label: string, value: string, signatureImageUrl = ""): TableCell {
  const stack: Content[] = [{ text: label, bold: true }];

  if (signatureImageUrl) {
    stack.push({
      image: signatureImageUrl,
      fit: [110, 30],
      alignment: "center",
      margin: [0, 8, 0, -16],
    });
  }

  stack.push({
    text: value,
    bold: true,
    alignment: "center",
    margin: [0, signatureImageUrl ? 0 : 22, 0, 0],
  });

  return {
    stack,
    margin: [3, 3, 3, 3],
  };
}

function headerCell(text: string, alignment: "left" | "right" = "left"): TableCell {
  return {
    text,
    bold: true,
    alignment,
    margin: [3, 3, 3, 3],
  };
}

function bodyCell(text: string, alignment: "left" | "right" = "left"): TableCell {
  return {
    text,
    alignment,
    margin: [3, 3, 3, 3],
  };
}

function getPurchaseRequestCostTotal(record: Pick<PurchaseRequestRecord, "items">) {
  return record.items.reduce((total, item) => total + (Number(item.cost) || 0), 0);
}

function getPurchaseRequestQuantityTotal(record: Pick<PurchaseRequestRecord, "items">) {
  return record.items.reduce((total, item) => total + (Number(item.quantity) || 0), 0);
}

function formatPurchaseRequestQuantity(quantity: number) {
  return Math.trunc(Number(quantity) || 0).toLocaleString("en-US");
}

function purchaseRequestReportHasCost(record: Pick<PurchaseRequestRecord, "items">) {
  return record.items.some((item) => Number(item.cost) > 0);
}

function purchaseRequestReportHasSupplier(record: Pick<PurchaseRequestRecord, "items" | "vceCode" | "vceName">) {
  return purchaseRequestReportHasCost(record) && Boolean(record.vceCode.trim() || record.vceName.trim());
}

function getPrNumberFontSize(value: string) {
  if (value.length > 12) {
    return 12;
  }

  if (value.length > 9) {
    return 15;
  }

  return 20;
}

const noBordersLayout = {
  hLineWidth: () => 0,
  vLineWidth: () => 0,
  paddingLeft: () => 0,
  paddingRight: () => 0,
  paddingTop: () => 0,
  paddingBottom: () => 0,
};

const outerLayout = {
  hLineWidth: () => 1,
  vLineWidth: () => 1,
  paddingLeft: () => 0,
  paddingRight: () => 0,
  paddingTop: () => 0,
  paddingBottom: () => 0,
};

const thinGridLayout = {
  hLineWidth: () => 0.35,
  vLineWidth: () => 0.35,
  paddingLeft: () => 0,
  paddingRight: () => 0,
  paddingTop: () => 0,
  paddingBottom: () => 0,
};

const approvalLayout = {
  hLineWidth: (rowIndex: number) => (rowIndex === 0 ? 0 : 0.35),
  vLineWidth: () => 0.35,
  paddingLeft: () => 0,
  paddingRight: () => 0,
  paddingTop: () => 0,
  paddingBottom: () => 0,
};
