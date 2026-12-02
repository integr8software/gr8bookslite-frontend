import { getSalesQuotationItemDiscountAmount } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { createBlankSalesInvoiceLineItem } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { recalculateSalesInvoiceLineItem } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { SalesInvoiceLineItem } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import type { SalesQuotationItem } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";

export function mergeSalesInvoiceImportedItems(rows: SalesInvoiceLineItem[], imported: SalesQuotationItem[], itemOptions: ItemRecord[]): SalesInvoiceLineItem[] {
  if (imported.length === 0) return rows;
  const previous = rows[rows.length - 1];
  const retained = previous && (!previous.itemCode.trim() || !previous.name.trim()) ? rows.slice(0, -1) : rows;
  return [...retained, ...imported.map((item) => {
    const treatment = itemOptions.find((option) => option.id === item.itemId)?.taxTreatment.trim().toLowerCase() ?? "";
    const vatType = treatment.includes("exempt") ? "VAT Exempt"
      : treatment.includes("zero rated") || treatment.includes("zero-rated") ? "Zero Rated"
      : item.vatable === "True" ? "VATable" : "";
    return recalculateSalesInvoiceLineItem(createBlankSalesInvoiceLineItem({
      itemId: item.itemId,
      itemCode: item.itemCode,
      barcode: item.barcode,
      name: item.itemName,
      uom: item.uom,
      quantity: item.quantity.toFixed(4),
      price: item.itemPrice.toFixed(4),
      discount: getSalesQuotationItemDiscountAmount(item).toFixed(2),
      resCenter: item.responsibilityCenter,
      vatable: item.vatable,
      vatInc: item.vatInclusive,
      vatType,
    }));
  })];
}
