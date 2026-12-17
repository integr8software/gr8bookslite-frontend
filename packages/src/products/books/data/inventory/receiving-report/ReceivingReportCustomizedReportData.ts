import type { ReceivingReportReportTotals, ReceivingReportReportValues } from "@gr8books/frontend/products/books/ui/inventory/receiving-report/reports/ReceivingReportReportPreview";
import { formatInventoryCustomizedReportDate as reportDate, formatInventoryCustomizedReportNumber as reportNumber, type InventoryCustomizedReportValues } from "@gr8books/frontend/products/books/data/inventory/shared/InventoryCustomizedReportData";

/** Maps Receiving Report form values to the shared inventory Customized Reports values. */
export function createReceivingReportReportValues(values: ReceivingReportReportValues, totals: ReceivingReportReportTotals): InventoryCustomizedReportValues {
  return {
    reportTitle: "RECEIVING REPORT",
    documentNo: values.transNo,
    fields: {
      partyName: values.vceName || values.vceCode,
      partyAddress: values.address,
      contactNo: values.contactNo,
      documentDate: reportDate(values.documentDate),
      deliveryDate: reportDate(values.deliveryDate),
      drNo: values.drNo,
      prNo: values.prNo,
      poNo: values.poNo,
      grossAmount: reportNumber(totals.grossAmount),
      vatAmount: reportNumber(totals.vatAmount),
      ewtAmount: reportNumber(totals.ewtAmount),
      netAmount: reportNumber(totals.netAmount),
    },
    items: values.lines
      .filter((line) => line.barcode || line.description || line.rrQty)
      .map((line) => ({
        barcode: line.barcode,
        itemName: line.description,
        uom: line.uom,
        cost: reportNumber(line.cost),
        poQty: reportNumber(line.poQty),
        rrQty: reportNumber(line.rrQty),
        grossAmount: reportNumber(line.grossAmount),
        vatAmount: reportNumber(line.vatAmount),
        netAmount: reportNumber(line.netAmount),
      })),
  };
}
