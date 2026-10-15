import { getDefaultCustomizeReportLayout } from "@/app/src/products/accounting/data/system-administration/customized-reports/CustomizeReportData";
import { normalizePettyCashReplenishmentLayout } from "@/app/src/products/accounting/data/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentStandardDocumentPreset";
import { createPettyCashReplenishmentReportData } from "@/app/src/products/accounting/data/system-administration/customized-reports/PettyCashReplenishmentStandardDocumentPreset";
import { GetCustomizedReportLayout } from "@/app/src/products/accounting/services/system-administration/customized-reports/CustomizeReportApi";
import { RenderCustomizeReportPdf } from "@/app/src/products/accounting/services/system-administration/customized-reports/CustomizeReportPdfService";
import type { PettyCashReplenishmentFormValues } from "@/app/src/products/accounting/types/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { FormSignatoryRow } from "@/app/src/products/accounting/types/system-administration/form-signatory/FormSignatoryTypes";
import type { CustomizeReportLayout } from "@/app/src/products/accounting/types/system-administration/customized-reports/CustomizeReportTypes";
import type { WorkspaceCompanyRecord } from "@/app/src/platform/workspace/types/WorkspaceCompanyTypes";
import {
  buildReportTemplate,
  getPageSetupWithDefaults,
  getReportStorageKey,
  isSavedLayout,
} from "@/app/src/products/accounting/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

const reportId = "cash-disbursement-petty-cash-replenishment";

export async function loadPettyCashReplenishmentLayout(branchUnitId?: number | null): Promise<CustomizeReportLayout> {
  if (branchUnitId) {
    try {
      const saved = await GetCustomizedReportLayout("PCR", branchUnitId);
      if (saved && isSavedLayout(saved.layout)) {
        window.localStorage.setItem(getReportStorageKey(reportId, branchUnitId), JSON.stringify(saved.layout));
        return normalizePettyCashReplenishmentLayout(saved.layout);
      }
    } catch {
      // Offline preview can use the layout last saved for this branch.
    }
  }
  const storageKey = getReportStorageKey(reportId, branchUnitId);
  const stored = window.localStorage.getItem(storageKey);
  if (stored) {
    try {
      const layout: unknown = JSON.parse(stored);
      if (isSavedLayout(layout)) return normalizePettyCashReplenishmentLayout(layout);
    } catch {
      window.localStorage.removeItem(storageKey);
    }
  }
  return getDefaultCustomizeReportLayout(reportId);
}

function getTemplate(layout: CustomizeReportLayout) {
  const standard = getDefaultCustomizeReportLayout(reportId);
  return buildReportTemplate(
    layout.fields,
    layout.lines,
    getPageSetupWithDefaults(layout.pageSetup),
    layout.tableSetup ?? standard.tableSetup!,
    "",
    20,
  );
}

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character] ?? character,
  );
}

export function createPettyCashReplenishmentPreviewHtml(
  values: PettyCashReplenishmentFormValues,
  layout: CustomizeReportLayout,
  company?: WorkspaceCompanyRecord,
  signatories: FormSignatoryRow[] = [],
) {
  const data = createPettyCashReplenishmentReportData(values, company, signatories);
  const template = getTemplate(layout);
  const itemsPattern = /{{#each items}}([\s\S]*?){{\/each}}/g;
  const rowTemplate = template.match(itemsPattern)?.[0]?.replace(/^{{#each items}}|{{\/each}}$/g, "") ?? "";
  const items = Array.isArray(data.items) ? (data.items as Array<Record<string, unknown>>) : [];
  const rows = items.map((item) => rowTemplate.replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeHtml(item[key.trim()]))).join("");
  return template.replace(itemsPattern, rows).replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeHtml(data[key.trim()]));
}

export async function openPettyCashReplenishmentCustomizedPdf(
  values: PettyCashReplenishmentFormValues,
  layout: CustomizeReportLayout,
  company?: WorkspaceCompanyRecord,
  signatories: FormSignatoryRow[] = [],
) {
  const page = getPageSetupWithDefaults(layout.pageSetup);
  const previewWindow = window.open("", "_blank");
  try {
    const blob = await RenderCustomizeReportPdf({
      template: getTemplate(layout),
      data: createPettyCashReplenishmentReportData(values, company, signatories),
      fileName: `PCR-${values.transactionNo || "preview"}`,
      page: { format: page.format, height: page.height, landscape: page.orientation === "landscape", width: page.width },
    });
    const url = URL.createObjectURL(blob);
    if (previewWindow) previewWindow.location.href = url;
    else window.location.href = url;
  } catch (error) {
    previewWindow?.close();
    throw error;
  }
}
