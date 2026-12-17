import type { PickListFormValues } from "@gr8books/frontend/products/books/types/inventory/pick-list/PickListTypes";
import { formatInventoryCustomizedReportDate as reportDate, formatInventoryCustomizedReportNumber as reportNumber, type InventoryCustomizedReportValues } from "@gr8books/frontend/products/books/data/inventory/shared/InventoryCustomizedReportData";

/** Maps Pick List form values to the shared inventory Customized Reports values. */
export function createPickListReportValues(values: PickListFormValues): InventoryCustomizedReportValues {
  return {
    reportTitle: "PICK LIST",
    documentNo: values.transactionNo,
    fields: {
      partyName: values.partyName || values.partyCode,
      driverName: values.driverName,
      plateNo: values.plateNo,
      cluster: values.cluster,
      documentDate: reportDate(values.documentDate),
      deliveryDate: reportDate(values.deliveryDate),
      status: values.status,
      remarks: values.remarks,
    },
    items: values.lineEntries
      .filter((entry) => entry.itemCode || entry.itemName)
      .map((entry) => ({
        soNo: entry.soNo,
        itemCode: entry.itemCode,
        barcode: entry.barcode,
        itemName: entry.itemName,
        soQty: reportNumber(entry.soQuantity),
        plQty: reportNumber(entry.plQuantity),
        uom: entry.uom,
        expirationDate: reportDate(entry.expirationDate),
        lotNo: entry.lotNo,
      })),
  };
}
