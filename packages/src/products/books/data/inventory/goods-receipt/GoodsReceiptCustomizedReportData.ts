import type { GoodsReceiptFormValues } from "@gr8books/frontend/products/books/types/inventory/goods-receipt/GoodsReceiptTypes";
import { formatInventoryCustomizedReportDate as reportDate, formatInventoryCustomizedReportNumber as reportNumber, type InventoryCustomizedReportValues } from "@gr8books/frontend/products/books/data/inventory/shared/InventoryCustomizedReportData";

/** Maps Goods Receipt form values to the shared inventory Customized Reports values. */
export function createGoodsReceiptReportValues(values: GoodsReceiptFormValues): InventoryCustomizedReportValues {
  return {
    reportTitle: "GOODS RECEIPT",
    documentNo: values.transactionNo,
    fields: {
      sourceWarehouse: values.sourceWarehouse,
      destination: values.receivingWarehouse || values.projectRef || values.vceCode,
      partyName: values.vceName,
      documentDate: reportDate(values.documentDate),
      status: values.status,
      projectRef: [values.projectRef, values.projectName].filter(Boolean).join(" - "),
      remarks: values.remarks,
    },
    items: values.lineEntries
      .filter((entry) => entry.itemCode || entry.itemName)
      .map((entry) => ({
        itemCode: entry.itemCode,
        itemName: entry.itemName,
        uom: entry.uom,
        quantity: reportNumber(entry.receivedQuantity),
      })),
  };
}
