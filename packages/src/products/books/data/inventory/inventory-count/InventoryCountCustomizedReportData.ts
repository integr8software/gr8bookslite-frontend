import type { InventoryCountValues } from "@gr8books/frontend/products/books/types/inventory/inventory-count/InventoryCountTypes";
import { formatInventoryCustomizedReportDate as reportDate, formatInventoryCustomizedReportNumber as reportNumber, type InventoryCustomizedReportValues } from "@gr8books/frontend/products/books/data/inventory/shared/InventoryCustomizedReportData";

/** Maps Inventory Count values to the shared inventory Customized Reports values. */
export function createInventoryCountReportValues(values: InventoryCountValues): InventoryCustomizedReportValues {
  return {
    reportTitle: "INVENTORY COUNT",
    documentNo: values.countNo,
    fields: {
      warehouse: values.warehouse,
      counter: values.counter,
      uploader: values.uploader,
      documentDate: reportDate(values.countDate),
      status: values.status,
      remarks: values.remarks,
    },
    items: values.lines
      .filter((line) => line.itemCode || line.itemName)
      .map((line) => ({
        itemCode: line.itemCode,
        itemName: line.itemName,
        uom: line.uom,
        stockQty: reportNumber(line.systemQty),
        countQty: reportNumber(line.countQty),
        varianceQty: reportNumber(line.variance),
      })),
  };
}
