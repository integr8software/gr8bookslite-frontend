import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

/** 1x1 transparent GIF so an image field without a company logo renders blank instead of a broken image. */
const EmptyCompanyLogo = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

/** Smallest number of table rows printed, so a short document keeps the layout's table height. */
const MinimumReportRows = 5;

/** Module-neutral inventory document values; each inventory module maps its form into this shape. */
export type InventoryCustomizedReportValues = {
  reportTitle: string;
  documentNo: string;
  /** Header bindings used by the module's layout, e.g. `{ partyName, documentDate }`. */
  fields: Record<string, string>;
  /** Table rows keyed by the layout's column keys. */
  items: Array<Record<string, string>>;
};

/** Formats a date for the printed report; blank stays blank. */
export function formatInventoryCustomizedReportDate(value: string | undefined) {
  return value ? formatTransactionDisplayDate(value) || value : "";
}

/** Formats a quantity or amount with 2 decimals; blank or invalid values print blank. */
export function formatInventoryCustomizedReportNumber(value: string | number | undefined) {
  if (value === undefined || value === "") {
    return "";
  }
  const amount = typeof value === "number" ? value : Number.parseFloat(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(amount) ? amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "";
}

/** Maps inventory document values to the bindings used by the inventory Customized Reports layouts. */
export function createInventoryCustomizedReportData(values: InventoryCustomizedReportValues, company?: WorkspaceCompanyRecord) {
  const items = values.items.map((item, index) => ({ lineNo: String(index + 1), ...item }));
  const columnKeys = Array.from(new Set(items.flatMap((item) => Object.keys(item))));

  while (items.length < MinimumReportRows) {
    items.push(Object.fromEntries(columnKeys.map((key) => [key, ""])) as (typeof items)[number]);
  }

  return {
    companyName: company?.name || "",
    companyAddress: company?.address || "",
    companyTinLine: company?.tin ? `VAT REG TIN: ${company.tin}` : "",
    companyContactLine: [company?.contactNumber, company?.website].filter(Boolean).join(" | "),
    logoImageUrl: company?.logoUrl || EmptyCompanyLogo,
    reportTitle: values.reportTitle,
    documentNo: values.documentNo,
    ...values.fields,
    items,
  };
}
