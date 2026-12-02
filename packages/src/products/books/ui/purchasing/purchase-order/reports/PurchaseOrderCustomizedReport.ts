import toast from "react-hot-toast";
import { formatAccountsPayableVoucherAmountInWords } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import {
  CustomizeReportModuleOptions,
  getDefaultCustomizeReportLayout,
  migratePurchaseOrderCustomizeReportFields,
  migratePurchaseOrderCustomizeReportLines,
} from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import {
  formatPurchaseOrderAmount,
  formatPurchaseOrderDate,
  getPurchaseOrderItemAmounts,
  getPurchaseOrderTotals,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import { GetCustomizedReportLayout } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportApi";
import { RenderCustomizeReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportPdfService";
import type { PurchaseOrderRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import {
  buildReportTemplate,
  getMarginSetupWithDefaults,
  getPageSetupWithDefaults,
  getPurchaseOrderCustomizeReportTableSetup,
  getReportStorageKey,
  isSavedLayout,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";
import { createCustomizeReportCodeDataUrl } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportCodeUtils";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const PurchaseOrderReportId = "purchasing-purchase-order";
const PurchaseOrderModuleCode = "PO";

type PurchaseOrderReportContext = {
  branchName?: string | null;
  companyName?: string | null;
  companyAddress?: string | null;
  companyContactNumber?: string | null;
  companyWebsite?: string | null;
  companyLogoUrl?: string | null;
  companyTin?: string | null;
};

type PurchaseOrderCustomizeReportData = Record<string, unknown> & {
  items: Array<Record<string, string>>;
};

export async function openPurchaseOrderCustomizedReportPdf(
  record: PurchaseOrderRecord,
  branchUnitId?: number | null,
  context: PurchaseOrderReportContext = {},
) {
  const previewWindow = window.open("", "_blank");

  try {
    const pdfBlob = await createPurchaseOrderCustomizedReportPdfBlob(record, branchUnitId, context);
    const pdfUrl = URL.createObjectURL(pdfBlob);

    if (previewWindow) {
      previewWindow.location.href = pdfUrl;
    } else {
      window.location.href = pdfUrl;
    }
  } catch (error) {
    previewWindow?.close();
    toast.error(getApiErrorMessage(error, "Unable to generate customized purchase order preview."));
  }
}

export async function createPurchaseOrderCustomizedReportPdfBlob(
  record: PurchaseOrderRecord,
  branchUnitId?: number | null,
  context: PurchaseOrderReportContext = {},
) {
  const report = CustomizeReportModuleOptions.find((option) => option.id === PurchaseOrderReportId);
  const layout = await loadPurchaseOrderCustomizeReportLayout(branchUnitId);
  const pageSetup = getPageSetupWithDefaults(layout.pageSetup);
  const tableSetup = getPurchaseOrderCustomizeReportTableSetup(layout.tableSetup);
  const template = buildReportTemplate(layout.fields, layout.lines, pageSetup, tableSetup);
  return RenderCustomizeReportPdf({
    template,
    data: createPurchaseOrderCustomizeReportData(record, context, layout),
    fileName: `${report?.documentPrefix ?? PurchaseOrderModuleCode}-${record.transNo}-custom-report`,
    page: {
      format: pageSetup.format,
      height: pageSetup.height,
      landscape: pageSetup.orientation === "landscape",
      width: pageSetup.width,
    },
  });
}

export async function loadPurchaseOrderCustomizeReportLayout(branchUnitId?: number | null) {
  if (branchUnitId) {
    try {
      const savedReport = await GetCustomizedReportLayout(PurchaseOrderModuleCode, branchUnitId);

      if (savedReport && isSavedLayout(savedReport.layout)) {
        const layout = withMarginDefaults(savedReport.layout);
        window.localStorage.setItem(getReportStorageKey(PurchaseOrderReportId), JSON.stringify(layout));
        return layout;
      }
    } catch {
      // Offline and not-yet-configured branches use the cached/default layout.
    }
  }

  return getStoredPurchaseOrderCustomizeReportLayout();
}

export function getStoredPurchaseOrderCustomizeReportLayout(): CustomizeReportLayout {
  if (typeof window === "undefined") {
    return getDefaultCustomizeReportLayout(PurchaseOrderReportId);
  }

  const storedLayout = window.localStorage.getItem(getReportStorageKey(PurchaseOrderReportId));

  if (storedLayout) {
    try {
      const parsedLayout: unknown = JSON.parse(storedLayout);

      if (isSavedLayout(parsedLayout)) {
        return withMarginDefaults(parsedLayout);
      }
    } catch {
      window.localStorage.removeItem(getReportStorageKey(PurchaseOrderReportId));
    }
  }

  return getDefaultCustomizeReportLayout(PurchaseOrderReportId);
}

export function createPurchaseOrderCustomizeReportPreviewHtml(
  record: PurchaseOrderRecord,
  layout: CustomizeReportLayout,
  context: PurchaseOrderReportContext = {},
) {
  const pageSetup = getPageSetupWithDefaults(layout.pageSetup);
  const tableSetup = getPurchaseOrderCustomizeReportTableSetup(layout.tableSetup);
  const template = buildReportTemplate(layout.fields, layout.lines, pageSetup, tableSetup);
  const data = createPurchaseOrderCustomizeReportData(record, context, layout);
  const itemsPattern = /{{#each items}}([\s\S]*?){{\/each}}/g;
  const itemTemplate = template.match(itemsPattern)?.[0]?.replace(/^{{#each items}}|{{\/each}}$/g, "") ?? "";
  const rows = data.items
    .map((item) => itemTemplate.replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeCustomizeReportValue(item[key.trim()])))
    .join("");

  const renderedTemplate = template
    .replace(itemsPattern, rows)
    .replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeCustomizeReportValue(data[key.trim()]));

  return renderedTemplate.replace(
    "</head>",
    `<style>
      html { min-width: 100%; background: #f8fafc; }
      body { min-width: 100%; background: #f8fafc; }
      .report-document { margin-left: auto; margin-right: auto; }
    </style></head>`,
  );
}

function createPurchaseOrderCustomizeReportData(
  record: PurchaseOrderRecord,
  context: PurchaseOrderReportContext,
  layout: CustomizeReportLayout,
): PurchaseOrderCustomizeReportData {
  const totals = getPurchaseOrderTotals(record);
  const documentDate = formatPurchaseOrderDate(record.documentDate);
  const deliveryDate = formatPurchaseOrderDate(record.deliveryDate);
  const currencySymbol = record.currency === "PHP" ? "₱" : record.currency;
  const withCurrency = (amount: number) => `${currencySymbol} ${formatPurchaseOrderAmount(amount)}`.trim();
  const generatedAt = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date());
  const referenceCodeField = layout.fields.find((field) => field.binding === "referenceCodeImage" && field.visible);

  return {
    companyName: context.companyName || "",
    branchName: context.branchName || "",
    companyTin: context.companyTin || "",
    vatRegTin: "",
    companyAddress: context.companyAddress || "",
    companyWebsite: context.companyWebsite || "",
    companyContactLine: [context.companyContactNumber, context.companyWebsite].filter(Boolean).join("  |  "),
    logoImageUrl: context.companyLogoUrl || "",
    telephoneNo: context.companyContactNumber || "",
    companyTinLine: context.companyTin ? `TIN: ${context.companyTin}` : "",
    reportTitle: "PURCHASE ORDER",
    documentSubtitle: record.purchaseType || "",
    purchaseType:
      typeof record.purchaseType === "string" && record.purchaseType.trim()
        ? /^purchase of /i.test(record.purchaseType.trim())
          ? record.purchaseType.trim()
          : `Purchase of ${record.purchaseType.trim()}`
        : "",
    documentNo: record.transNo,
    documentDate,
    deliveryDate,
    status: record.status || "",
    checkVoucherDate: `Purchase Order Date: ${documentDate}`,
    checkDmNo: deliveryDate ? `Delivery Date: ${deliveryDate}` : "",
    refNo: record.prNo ? `PR No.: ${record.prNo}` : "",
    partyName: record.vceName || record.vceCode,
    amountInWords: formatAccountsPayableVoucherAmountInWords(totals.netAmount, record.currency),
    purpose: record.remarks || record.projectName,
    address: record.address,
    emailAddress: record.emailAddress,
    contactNo: record.contactNo,
    contactPerson: record.contactPerson,
    termsOfPayment: record.termsOfPayment,
    currency: record.currency,
    currencySymbol,
    projectCode: record.projectCode,
    projectName: record.projectName,
    reference: record.prNo ? `PR ${record.prNo}` : "",
    remarks: record.remarks,
    termsAndConditions: "",
    reviewedBy: "",
    referenceCodeImage: referenceCodeField
      ? createCustomizeReportCodeDataUrl(referenceCodeField.codeFormat || "barcode", record.transNo)
      : "",
    verificationLabel: record.transNo ? `PO ${record.transNo}` : "",
    generatedFooter: `Generated from Gr8Books Neo  |  ${generatedAt}`,
    warehouse: context.branchName || record.projectName,
    preparedBy: "",
    verifiedBy: "",
    recommendedBy: "",
    approvedBy: "",
    totalAmount: formatPurchaseOrderAmount(totals.netAmount),
    totalAmountWithCurrency: withCurrency(totals.netAmount),
    tableTotalAmount: withCurrency(totals.netAmount),
    tableTotalLabel: "TOTAL",
    totalGrossWithCurrency: withCurrency(totals.grossAmount),
    discountWithCurrency: withCurrency(totals.discountAmount),
    vatWithCurrency: withCurrency(totals.vatAmount),
    totalGrossAmount: formatPurchaseOrderAmount(totals.grossAmount),
    totalVatAmount: formatPurchaseOrderAmount(totals.vatAmount),
    amountExVat: formatPurchaseOrderAmount(totals.grossAmount),
    discountAmount: formatPurchaseOrderAmount(totals.discountAmount),
    netBeforeVatAmount: formatPurchaseOrderAmount(totals.netOfVatAmount),
    totalCredit: "",
    items: record.items.map<Record<string, string>>((item, index) => {
      const itemAmounts = getPurchaseOrderItemAmounts(item);
      const grossAmount = itemAmounts.grossAmount;
      const netAmount = itemAmounts.netAmount;

      return {
        lineNo: String(index + 1),
        account: item.itemCode,
        payee: record.vceName || record.vceCode,
        particulars: item.itemName,
        costCenter: item.responsibilityCenter,
        debit: formatPurchaseOrderAmount(netAmount),
        credit: "",
        itemCode: item.itemCode,
        barcode: item.barcode,
        description: item.itemName,
        itemName: item.itemName,
        qty: formatPurchaseOrderAmount(item.quantity),
        quantity: formatPurchaseOrderAmount(item.quantity),
        uom: item.uom,
        unitCost: formatPurchaseOrderAmount(item.cost),
        cost: formatPurchaseOrderAmount(item.cost),
        grossAmount: formatPurchaseOrderAmount(grossAmount),
        discountAmount: formatPurchaseOrderAmount(item.discountAmount),
        discountRate: formatPurchaseOrderAmount(item.discountRate),
        vatAmount: formatPurchaseOrderAmount(itemAmounts.vatAmount),
        netAmount: formatPurchaseOrderAmount(netAmount),
        amount: formatPurchaseOrderAmount(netAmount),
        prNo: item.linePrNo || record.prNo,
        canvassNo: item.canvassNo,
        remarks: item.linePrNo ? `PR ${item.linePrNo}` : item.canvassNo ? `Canvass ${item.canvassNo}` : "",
      };
    }),
  };
}

function withMarginDefaults(layout: CustomizeReportLayout): CustomizeReportLayout {
  return {
    ...layout,
    fields: migratePurchaseOrderCustomizeReportFields(layout.fields),
    lines: migratePurchaseOrderCustomizeReportLines(
      layout.lines,
      layout.fields.some((field) => field.id.startsWith("po-standard-")),
    ),
    marginSetup: getMarginSetupWithDefaults(layout.marginSetup),
  };
}

function escapeCustomizeReportValue(value: unknown) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
