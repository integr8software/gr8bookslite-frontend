import { RenderCustomizeReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportPdfService";
import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import {
  buildReportTemplate,
  getPageSetupWithDefaults,
  getTableSetupWithDefaults,
  normalizeCustomizeReportValue,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

type ReportData = Record<string, unknown> & { items: Array<Record<string, unknown>> };

function getCashFundTopSpacing(layout: CustomizeReportLayout) {
  return layout.fields.some((field) => field.id === "pcv-no-label" || field.id === "pcr-no-label") ? 20 : 0;
}

export function getCustomizedReportPreviewHeight(layout: CustomizeReportLayout, itemCount: number) {
  const tableSetup = getTableSetupWithDefaults(layout.tableSetup);
  const tableHeight = tableSetup.y + tableSetup.rowHeight * (
    Math.max(1, itemCount) + (tableSetup.showHeader ? 1 : 0) + (tableSetup.footerRow ? 1 : 0)
  );
  const fieldHeight = layout.fields
    .filter((field) => field.visible && !field.atEndOfReport)
    .reduce((height, field) => Math.max(height, field.y + field.height), 0);

  const endFields = layout.fields.filter((field) => field.visible && field.atEndOfReport);
  const endLines = layout.lines.filter((line) => line.visible && line.atEndOfReport);
  const endSectionHeight = endFields.length || endLines.length
    ? Math.max(
        ...endFields.map((field) => field.y + field.height),
        ...endLines.map((line) => line.y + (line.orientation === "vertical" ? line.length : line.thickness)),
        0,
      ) - Math.min(...endFields.map((field) => field.y), ...endLines.map((line) => line.y))
    : 0;
  const endSectionMarginTop = layout.fields.some((field) => field.id === "pcr-amount-words-label")
    ? 10
    : layout.fields.some((field) => field.id === "pcv-no-label") && (endFields.length || endLines.length)
      ? Math.max(16, Math.min(...endFields.map((field) => field.y), ...endLines.map((line) => line.y))
        - tableSetup.y - tableSetup.rowHeight * (tableSetup.previewRows + Number(tableSetup.showHeader) + Number(Boolean(tableSetup.footerRow))))
      : 0;

  return Math.ceil(Math.max(layout.pageSetup.height, tableHeight + endSectionHeight + endSectionMarginTop, fieldHeight) + getCashFundTopSpacing(layout) + 24);
}

// afterItemsHtml is final HTML for fixed sections that follow the items table (for example PCF/RF Count Sheet B-E).
function getTemplate(layout: CustomizeReportLayout, afterItemsHtml = "") {
  const page = getPageSetupWithDefaults(layout.pageSetup);
  return {
    page,
    template: buildReportTemplate(
      layout.fields,
      layout.lines,
      page,
      getTableSetupWithDefaults(layout.tableSetup),
      afterItemsHtml,
      getCashFundTopSpacing(layout),
    ),
  };
}

function escapeValue(value: unknown) {
  return normalizeCustomizeReportValue(value)
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export function createCustomizedReportPreviewHtml(layout: CustomizeReportLayout, data: ReportData, afterItemsHtml = "") {
  const { template } = getTemplate(layout, afterItemsHtml);
  return template
    .replace(/{{#each items}}([\s\S]*?){{\/each}}/g, (_match, rowTemplate: string) =>
      data.items.map((item) =>
        rowTemplate.replace(/{{([^{}]+)}}/g, (_cellMatch, key: string) => escapeValue(item[key.trim()])),
      ).join(""),
    )
    .replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeValue(data[key.trim()]))
    .replace("</head>", "<style>html,body{background:#f8fafc}.report-page{margin-inline:auto}</style></head>");
}

export async function openCustomizedReportPdf(layout: CustomizeReportLayout, data: ReportData, fileName: string, afterItemsHtml = "") {
  const previewWindow = window.open("", "_blank");
  try {
    const { page, template } = getTemplate(layout, afterItemsHtml);
    const blob = await RenderCustomizeReportPdf({
      template, data, fileName,
      page: {
        format: page.format, height: page.height, width: page.width,
        landscape: page.orientation === "landscape",
      },
    });
    const url = URL.createObjectURL(blob);
    if (previewWindow) previewWindow.location.href = url;
    else window.location.href = url;
  } catch (error) {
    previewWindow?.close();
    throw error;
  }
}
