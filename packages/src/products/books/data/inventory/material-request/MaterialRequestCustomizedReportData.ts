import type { MaterialRequestFormValues } from "@gr8books/frontend/products/books/types/inventory/material-request/MaterialRequestTypes";
import { formatInventoryCustomizedReportDate as reportDate, formatInventoryCustomizedReportNumber as reportNumber, type InventoryCustomizedReportValues } from "@gr8books/frontend/products/books/data/inventory/shared/InventoryCustomizedReportData";

/** Maps Material Request form values to the shared inventory Customized Reports values. */
export function createMaterialRequestReportValues(values: MaterialRequestFormValues): InventoryCustomizedReportValues {
  return {
    reportTitle: "MATERIAL REQUEST",
    documentNo: values.requestNo,
    fields: {
      warehouse: values.toWarehouse,
      requestor: values.department || values.vceName,
      documentDate: reportDate(values.documentDate),
      requiredDate: reportDate(values.requiredDate),
      purpose: values.purpose || values.remarks,
    },
    items: values.items
      .filter((item) => item.itemCode || item.itemName)
      .map((item) => ({
        itemCode: item.itemCode,
        itemName: item.itemName || item.description,
        uom: item.uom,
        requestQty: reportNumber(item.requestQuantity),
        stockQty: reportNumber(item.stockQuantity),
      })),
  };
}
