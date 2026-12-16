import type { GoodsIssueFormValues } from "@gr8books/frontend/products/books/types/inventory/goods-issue/GoodsIssueTypes";
import { formatInventoryCustomizedReportDate as reportDate, formatInventoryCustomizedReportNumber as reportNumber, type InventoryCustomizedReportValues } from "@gr8books/frontend/products/books/data/inventory/shared/InventoryCustomizedReportData";

/** Maps Goods Issue form values to the shared inventory Customized Reports values. */
export function createGoodsIssueReportValues(values: GoodsIssueFormValues): InventoryCustomizedReportValues {
  return {
    reportTitle: "GOODS ISSUE",
    documentNo: values.transactionNo,
    fields: {
      sourceWarehouse: values.sourceWarehouse,
      destination: values.projectRef || values.vceCode,
      partyName: values.vceName,
      documentDate: reportDate(values.documentDate),
      status: values.status,
      remarks: values.remarks,
    },
    items: values.lineEntries
      .filter((entry) => entry.itemCode || entry.itemName)
      .map((entry) => ({
        itemCode: entry.itemCode,
        itemName: entry.itemName,
        uom: entry.uom,
        quantity: reportNumber(entry.issueQuantity),
      })),
  };
}
