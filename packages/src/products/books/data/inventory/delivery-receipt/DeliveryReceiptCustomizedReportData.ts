import type { DeliveryReceiptFormValues } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import { formatInventoryCustomizedReportDate as reportDate, formatInventoryCustomizedReportNumber as reportNumber, type InventoryCustomizedReportValues } from "@gr8books/frontend/products/books/data/inventory/shared/InventoryCustomizedReportData";

/** Maps Delivery Receipt form values to the shared inventory Customized Reports values. */
export function createDeliveryReceiptReportValues(values: DeliveryReceiptFormValues): InventoryCustomizedReportValues {
  return {
    reportTitle: "DELIVERY RECEIPT",
    documentNo: values.transactionNo,
    fields: {
      partyName: values.vceName,
      billingAddress: values.billingAddress,
      shipToAddress: values.address,
      receivedBy: values.receivedBy,
      documentDate: reportDate(values.documentDate),
      deliveryDate: reportDate(values.deliveryDate),
      driverName: values.driverName,
      vehicleType: values.vehicleType,
      deliveryRoute: values.deliveryRoute,
      remarks: values.remarks,
    },
    items: values.lineEntries
      .filter((entry) => entry.itemCode || entry.name || entry.description)
      .map((entry) => ({
        itemName: entry.name || entry.description || entry.itemCode,
        uom: entry.uom,
        quantity: reportNumber(entry.quantity),
        warehouse: entry.warehouse,
      })),
  };
}
