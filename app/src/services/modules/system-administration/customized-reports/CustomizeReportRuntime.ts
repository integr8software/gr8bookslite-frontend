import { RenderCustomizeReportPdf } from "@/app/src/services/modules/system-administration/customized-reports/CustomizeReportPdfService";
import type { CustomizeReportLayout } from "@/app/src/types/modules/system-administration/customized-reports/CustomizeReportTypes";
import {
  buildReportTemplate,
  getPageSetupWithDefaults,
  getTableSetupWithDefaults,
} from "@/app/src/ui/modules/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

type ReportData = Record<string, unknown> & { items: Array<Record<string, unknown>> };

function getTemplate(layout: CustomizeReportLayout) {
  const page = getPageSetupWithDefaults(layout.pageSetup);
  return {
    page,
    template: buildReportTemplate(layout.fields, layout.lines, page, getTableSetupWithDefaults(layout.tableSetup)),
  };
}

function escapeValue(value: unknown) {
  return String(value ?? "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export function createCustomizedReportPreviewHtml(layout: CustomizeReportLayout, data: ReportData) {
  const { template } = getTemplate(layout);
  return template
    .replace(/{{#each items}}([\s\S]*?){{\/each}}/g, (_match, rowTemplate: string) =>
      data.items.map((item) =>
        rowTemplate.replace(/{{([^{}]+)}}/g, (_cellMatch, key: string) => escapeValue(item[key.trim()])),
      ).join(""),
    )
    .replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeValue(data[key.trim()]))
    .replace("</head>", "<style>html,body{background:#f8fafc}.report-page{margin-inline:auto}</style></head>");
}

export async function openCustomizedReportPdf(layout: CustomizeReportLayout, data: ReportData, fileName: string) {
  const previewWindow = window.open("", "_blank");
  try {
    const { page, template } = getTemplate(layout);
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
