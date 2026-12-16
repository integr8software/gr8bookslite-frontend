import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { formatAccountsPayableVoucherAmountInWords } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { formatCanvassFormAmount, getCanvassFormTotal, normalizeCanvassFormItem } from "@gr8books/frontend/products/books/data/purchasing/canvass-form/CanvassFormData";
import type { CanvassFormItem, CanvassFormRecord } from "@gr8books/frontend/products/books/types/purchasing/canvass-form/CanvassFormTypes";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

/** 1x1 transparent GIF so an image field without a company logo renders blank instead of a broken image. */
const EmptyCompanyLogo = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

/** Smallest number of table rows printed, so a short canvass keeps the layout's table height. */
const MinimumReportRows = 5;

function reportDate(value: string) {
  return formatTransactionDisplayDate(value) || value || "";
}

/** The selected supplier is stored as a code or a name; print the supplier name when it matches a quote. */
function getSelectedSupplierName(item: CanvassFormItem) {
  const quotes = [1, 2, 3, 4] as const;
  const match = quotes.find((index) => item.selectedSupplier && item.selectedSupplier === item[`supplierCode${index}`]);
  return match ? item[`supplierName${match}`] || item.selectedSupplier : item.selectedSupplier;
}

/** Maps a Canvass Form record to the bindings used by its Customized Reports layout. */
export function createCanvassFormCustomizedReportData(record: CanvassFormRecord, company?: WorkspaceCompanyRecord) {
  const items = record.items.map((rawItem) => {
    const item = normalizeCanvassFormItem(rawItem);
    return {
      prNo: item.prNo,
      itemCode: item.itemCode,
      description: item.description,
      uom: item.uom,
      qty: formatCanvassFormAmount(item.quantity),
      moq: formatCanvassFormAmount(item.minimumOrderQuantity),
      supplier1: item.supplierName1,
      cost1: formatCanvassFormAmount(item.unitCost1),
      supplier2: item.supplierName2,
      cost2: formatCanvassFormAmount(item.unitCost2),
      supplier3: item.supplierName3,
      cost3: formatCanvassFormAmount(item.unitCost3),
      supplier4: item.supplierName4,
      cost4: formatCanvassFormAmount(item.unitCost4),
      selectedSupplier: getSelectedSupplierName(item),
      totalCost: formatCanvassFormAmount(item.totalCost),
    };
  });

  while (items.length < MinimumReportRows) {
    items.push({
      prNo: "", itemCode: "", description: "", uom: "", qty: "", moq: "",
      supplier1: "", cost1: "", supplier2: "", cost2: "", supplier3: "", cost3: "", supplier4: "", cost4: "",
      selectedSupplier: "", totalCost: "",
    });
  }

  const total = getCanvassFormTotal(record);
  const currency = record.currency || "PHP";

  return {
    companyName: company?.name || "",
    companyAddress: company?.address || "",
    companyTinLine: company?.tin ? `VAT REG TIN: ${company.tin}` : "",
    companyContactLine: [company?.contactNumber, company?.website].filter(Boolean).join(" | "),
    logoImageUrl: company?.logoUrl || EmptyCompanyLogo,
    reportTitle: "CANVASS FORM",
    documentNo: record.transNo,
    documentDate: reportDate(record.documentDate),
    requiredBefore: reportDate(record.requiredBefore),
    status: record.status,
    requestedBy: record.requestedBy,
    projectName: [record.projectCode, record.projectName].filter(Boolean).join(" - "),
    purchaseType: record.purchaseType,
    responsibilityCenter: record.responsibilityCenter,
    currency,
    prNo: record.prNo,
    poNo: record.poNo,
    prPoNo: [record.prNo, record.poNo].filter(Boolean).join(" / "),
    termsOfPayment: record.termsOfPayment,
    remarks: record.remarks,
    totalAmount: total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    amountInWords: total > 0 ? formatAccountsPayableVoucherAmountInWords(total, currency) : "",
    preparedBy: "",
    checkedBy: "",
    approvedBy: "",
    items,
  };
}
