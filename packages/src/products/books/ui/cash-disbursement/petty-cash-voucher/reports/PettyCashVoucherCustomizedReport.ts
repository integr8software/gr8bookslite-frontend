import { getDefaultCustomizeReportLayout } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import { createPettyCashVoucherReportData } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/PettyCashVoucherReportData";
import { GetCustomizedReportLayout } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportApi";
import { RenderCustomizeReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportPdfService";
import type { PettyCashVoucherFormValues, PettyCashVoucherRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import {
  buildReportTemplate,
  getPageSetupWithDefaults,
  getReportStorageKey,
  isSavedLayout,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";
import { createCustomizeReportCodeDataUrl } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportCodeUtils";

const reportId = "cash-disbursement-petty-cash-voucher";

export async function loadPettyCashVoucherLayout(branchUnitId?: number | null): Promise<CustomizeReportLayout> {
  if (branchUnitId) {
    try {
      const saved = await GetCustomizedReportLayout("PCV", branchUnitId);
      if (saved && isSavedLayout(saved.layout)) {
        window.localStorage.setItem(getReportStorageKey(reportId, branchUnitId), JSON.stringify(saved.layout));
        return saved.layout;
      }
    } catch {
      // The branch-specific cache and current preset remain available if the API is unavailable.
    }
  }

  const storageKey = getReportStorageKey(reportId, branchUnitId);
  const stored = typeof window === "undefined" ? null : window.localStorage.getItem(storageKey);
  if (stored) {
    try {
      const layout: unknown = JSON.parse(stored);
      if (isSavedLayout(layout)) return layout;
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
  );
}

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, (character) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character,
  );
}

function getReportData(
  values: PettyCashVoucherFormValues,
  layout: CustomizeReportLayout,
  company?: WorkspaceCompanyRecord,
  record?: PettyCashVoucherRecord,
  signatories: FormSignatoryRow[] = [],
): Record<string, unknown> {
  const data = createPettyCashVoucherReportData(values, company, record, { includeDraftValues: true, signatories });
  const codeField = layout.fields.find((field) => field.binding === "referenceCodeImage" && field.visible);
  return {
    ...data,
    referenceCodeImage: codeField
      ? createCustomizeReportCodeDataUrl(codeField.codeFormat || "qrcode", values.transactionNo || record?.transactionNo || "")
      : "",
  };
}

export function createPettyCashVoucherPreviewHtml(
  values: PettyCashVoucherFormValues,
  layout: CustomizeReportLayout,
  company?: WorkspaceCompanyRecord,
  record?: PettyCashVoucherRecord,
  signatories: FormSignatoryRow[] = [],
) {
  const template = getTemplate(layout);
  const data = getReportData(values, layout, company, record, signatories);
  const itemsPattern = /{{#each items}}([\s\S]*?){{\/each}}/g;
  const rowTemplate = template.match(itemsPattern)?.[0]?.replace(/^{{#each items}}|{{\/each}}$/g, "") ?? "";
  const items = Array.isArray(data.items) ? (data.items as Array<Record<string, unknown>>) : [];
  const rows = items
    .map((item) => rowTemplate.replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeHtml(item[key.trim()])))
    .join("");
  return template.replace(itemsPattern, rows).replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeHtml(data[key.trim()]));
}

export async function openPettyCashVoucherCustomizedPdf(
  values: PettyCashVoucherFormValues,
  layout: CustomizeReportLayout,
  company?: WorkspaceCompanyRecord,
  record?: PettyCashVoucherRecord,
  signatories: FormSignatoryRow[] = [],
) {
  const previewWindow = window.open("", "_blank");
  try {
    const blob = await createPettyCashVoucherCustomizedPdfBlob(values, layout, company, record, signatories);
    const url = URL.createObjectURL(blob);
    if (previewWindow) previewWindow.location.href = url;
    else window.location.href = url;
  } catch (error) {
    previewWindow?.close();
    throw error;
  }
}

export function createPettyCashVoucherCustomizedPdfBlob(
  values: PettyCashVoucherFormValues,
  layout: CustomizeReportLayout,
  company?: WorkspaceCompanyRecord,
  record?: PettyCashVoucherRecord,
  signatories: FormSignatoryRow[] = [],
) {
  const page = getPageSetupWithDefaults(layout.pageSetup);
  return RenderCustomizeReportPdf({
    template: getTemplate(layout),
    data: getReportData(values, layout, company, record, signatories),
    fileName: `PCV-${values.transactionNo || record?.transactionNo || "preview"}`,
    page: { format: page.format, height: page.height, landscape: page.orientation === "landscape", width: page.width },
  });
}
