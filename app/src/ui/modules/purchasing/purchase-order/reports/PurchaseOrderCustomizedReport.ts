import toast from "react-hot-toast";
import {
  CustomizeReportModuleOptions,
  getDefaultCustomizeReportLayout,
  migratePurchaseOrderCustomizeReportFields,
  migratePurchaseOrderCustomizeReportLines,
} from "@/app/src/data/modules/system-administration/customized-reports/CustomizeReportData";
import {
  formatPurchaseOrderAmount,
  formatPurchaseOrderDate,
  getPurchaseOrderItemGrossAmount,
  getPurchaseOrderItemNetAmount,
  getPurchaseOrderTotals,
} from "@/app/src/data/modules/purchasing/purchase-order/PurchaseOrderData";
import { GetCustomizedReportLayout } from "@/app/src/services/modules/system-administration/customized-reports/CustomizeReportApi";
import { RenderCustomizeReportPdf } from "@/app/src/services/modules/system-administration/customized-reports/CustomizeReportPdfService";
import type { PurchaseOrderRecord } from "@/app/src/types/modules/purchasing/purchase-order/PurchaseOrderTypes";
import type { CustomizeReportLayout } from "@/app/src/types/modules/system-administration/customized-reports/CustomizeReportTypes";
import {
  buildReportTemplate,
  getMarginSetupWithDefaults,
  getPageSetupWithDefaults,
  getPurchaseOrderCustomizeReportTableSetup,
  getReportStorageKey,
  isSavedLayout,
} from "@/app/src/ui/modules/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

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
  const report = CustomizeReportModuleOptions.find((option) => option.id === PurchaseOrderReportId);
  const previewWindow = window.open("", "_blank");

  try {
    const layout = await loadPurchaseOrderCustomizeReportLayout(branchUnitId);
    const pageSetup = getPageSetupWithDefaults(layout.pageSetup);
    const tableSetup = getPurchaseOrderCustomizeReportTableSetup(layout.tableSetup);
    const template = buildReportTemplate(layout.fields, layout.lines, pageSetup, tableSetup);
    const pdfBlob = await RenderCustomizeReportPdf({
      template,
      data: createPurchaseOrderCustomizeReportData(record, context),
      fileName: `${report?.documentPrefix ?? PurchaseOrderModuleCode}-${record.transNo}-custom-report`,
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
    toast.error(error instanceof Error ? error.message : "Unable to generate customized purchase order preview.");
  }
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
  const data = createPurchaseOrderCustomizeReportData(record, context);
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
): PurchaseOrderCustomizeReportData {
  const totals = getPurchaseOrderTotals(record);
  const documentDate = formatPurchaseOrderDate(record.documentDate);
  const deliveryDate = formatPurchaseOrderDate(record.deliveryDate);

  return {
    companyName: context.companyName || "",
    companyTin: context.companyTin || "",
    vatRegTin: "",
    companyAddress: context.companyAddress || "",
    companyContactLine: [
      context.companyContactNumber ? `Contact: ${context.companyContactNumber}` : "",
      context.companyWebsite ? `Website: ${context.companyWebsite}` : "",
    ]
      .filter(Boolean)
      .join("  |  "),
    logoImageUrl: context.companyLogoUrl || "",
    telephoneNo: "",
    reportTitle: "PURCHASE ORDER",
    purchaseType:
      typeof record.purchaseType === "string" && record.purchaseType.trim()
        ? /^purchase of /i.test(record.purchaseType.trim())
          ? record.purchaseType.trim()
          : `Purchase of ${record.purchaseType.trim()}`
        : "",
    documentNo: record.transNo,
    documentDate,
    deliveryDate,
    checkVoucherDate: `Purchase Order Date: ${documentDate}`,
    checkDmNo: deliveryDate ? `Delivery Date: ${deliveryDate}` : "",
    refNo: record.prNo ? `PR No.: ${record.prNo}` : "",
    partyName: record.vceName || record.vceCode,
    amountInWords: "",
    purpose: record.remarks || record.projectName,
    address: record.address,
    contactNo: record.contactNo,
    contactPerson: record.contactPerson,
    termsOfPayment: record.termsOfPayment,
    currency: record.currency,
    currencySymbol: record.currency === "PHP" ? "₱" : record.currency,
    projectCode: record.projectCode,
    projectName: record.projectName,
    warehouse: context.branchName || record.projectName,
    preparedBy: "",
    verifiedBy: "",
    recommendedBy: "",
    approvedBy: "",
    totalAmount: formatPurchaseOrderAmount(totals.netAmount),
    totalAmountWithCurrency: `${record.currency === "PHP" ? "₱" : record.currency} ${formatPurchaseOrderAmount(totals.netAmount)}`.trim(),
    totalGrossAmount: formatPurchaseOrderAmount(totals.grossAmount),
    totalVatAmount: formatPurchaseOrderAmount(totals.vatAmount),
    amountExVat: formatPurchaseOrderAmount(totals.grossAmount),
    discountAmount: formatPurchaseOrderAmount(totals.discountAmount),
    netBeforeVatAmount: formatPurchaseOrderAmount(totals.netOfVatAmount),
    totalCredit: "",
    items: record.items.map<Record<string, string>>((item, index) => {
      const grossAmount = getPurchaseOrderItemGrossAmount(item);
      const netAmount = getPurchaseOrderItemNetAmount(item);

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
        vatAmount: formatPurchaseOrderAmount(item.vatAmount),
        netAmount: formatPurchaseOrderAmount(netAmount),
        amount: formatPurchaseOrderAmount(netAmount),
        prNo: item.linePrNo || record.prNo,
        canvassNo: item.canvassNo,
      };
    }),
  };
}

function withMarginDefaults(layout: CustomizeReportLayout): CustomizeReportLayout {
  return {
    ...layout,
    fields: migratePurchaseOrderCustomizeReportFields(layout.fields),
    lines: migratePurchaseOrderCustomizeReportLines(layout.lines),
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
