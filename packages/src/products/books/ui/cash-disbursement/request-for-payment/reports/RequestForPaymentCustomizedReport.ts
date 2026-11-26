import { getDefaultCustomizeReportLayout } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import { createRequestForPaymentReportData } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/RequestForPaymentReportData";
import { GetCustomizedReportLayout } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportApi";
import { RenderCustomizeReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportPdfService";
import type { RequestForPaymentFormValues, RequestForPaymentRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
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

const reportId = "cash-disbursement-request-for-payment";
const reportModuleCode = "RFP";

/** The branch's saved Customize Report layout for Request for Payment, else the standard layout. */
export async function loadRequestForPaymentLayout(branchUnitId?: number | null): Promise<CustomizeReportLayout> {
  if (branchUnitId) {
    try {
      const saved = await GetCustomizedReportLayout(reportModuleCode, branchUnitId);
      if (saved && isSavedLayout(saved.layout)) {
        window.localStorage.setItem(getReportStorageKey(reportId, branchUnitId), JSON.stringify(saved.layout));
        return saved.layout;
      }
    } catch {
      // The branch-specific cache and the standard layout remain available if the API is unavailable.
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
  return buildReportTemplate(layout.fields, layout.lines, getPageSetupWithDefaults(layout.pageSetup), layout.tableSetup ?? standard.tableSetup!);
}

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, (character) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character,
  );
}

function getReportData(
  values: RequestForPaymentFormValues,
  layout: CustomizeReportLayout,
  company?: WorkspaceCompanyRecord,
  record?: RequestForPaymentRecord,
  signatories: FormSignatoryRow[] = [],
): Record<string, unknown> {
  const data = createRequestForPaymentReportData(values, company, record, signatories);
  const codeField = layout.fields.find((field) => field.binding === "referenceCodeImage" && field.visible);
  return {
    ...data,
    referenceCodeImage: codeField
      ? createCustomizeReportCodeDataUrl(codeField.codeFormat || "qrcode", values.transactionNo || record?.transactionNo || "")
      : "",
  };
}

export function createRequestForPaymentPreviewHtml(
  values: RequestForPaymentFormValues,
  layout: CustomizeReportLayout,
  company?: WorkspaceCompanyRecord,
  record?: RequestForPaymentRecord,
  signatories: FormSignatoryRow[] = [],
) {
  const template = getTemplate(layout);
  const data = getReportData(values, layout, company, record, signatories);
  const itemsPattern = /{{#each items}}([\s\S]*?){{\/each}}/g;
  const rowTemplate = template.match(itemsPattern)?.[0]?.replace(/^{{#each items}}|{{\/each}}$/g, "") ?? "";
  const items = Array.isArray(data.items) ? (data.items as Array<Record<string, unknown>>) : [];
  const rows = items.map((item) => rowTemplate.replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeHtml(item[key.trim()]))).join("");
  return template.replace(itemsPattern, rows).replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeHtml(data[key.trim()]));
}

export async function openRequestForPaymentCustomizedPdf(
  values: RequestForPaymentFormValues,
  layout: CustomizeReportLayout,
  company?: WorkspaceCompanyRecord,
  record?: RequestForPaymentRecord,
  signatories: FormSignatoryRow[] = [],
) {
  const page = getPageSetupWithDefaults(layout.pageSetup);
  const previewWindow = window.open("", "_blank");
  try {
    const blob = await RenderCustomizeReportPdf({
      template: getTemplate(layout),
      data: getReportData(values, layout, company, record, signatories),
      fileName: `RFP-${values.transactionNo || record?.transactionNo || "preview"}`,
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
