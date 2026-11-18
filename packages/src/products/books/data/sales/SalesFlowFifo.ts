import { createDeliveryReceiptFormValuesFromRecord } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import type { DeliveryReceiptRecord } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import type { SalesInvoiceRecord } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

type Source = {
  id: string;
  approvedAt?: string | null;
  postedAt?: string | null;
  branchUnitId?: number;
  partyName?: string;
  customerName?: string;
  partyCode?: string;
  customerCode?: string;
};

export function compareSalesFlowSources(left: Source, right: Source) {
  const leftTime = Date.parse(left.approvedAt || left.postedAt || "") || 0;
  const rightTime = Date.parse(right.approvedAt || right.postedAt || "") || 0;
  if (leftTime !== rightTime) return leftTime - rightTime;
  const leftId = Number(left.id);
  const rightId = Number(right.id);
  return Number.isFinite(leftId) && Number.isFinite(rightId) ? leftId - rightId : left.id.localeCompare(right.id);
}

export function earlierOpenSource<T extends Source>(sources: T[], selected: T, isOpen: (source: T) => boolean) {
  const selectedParty = (selected.partyName || selected.customerName || "").trim().toLowerCase();
  const selectedCode = (selected.partyCode || selected.customerCode || "").trim().toLowerCase();
  return sources
    .filter((source) => {
      const sourceCode = (source.partyCode || source.customerCode || "").trim().toLowerCase();
      const sourceParty = (source.partyName || source.customerName || "").trim().toLowerCase();
      const sameParty = selectedCode && sourceCode ? selectedCode === sourceCode : selectedParty === sourceParty;
      return (
        source.id !== selected.id &&
        source.branchUnitId === selected.branchUnitId &&
        sameParty &&
        compareSalesFlowSources(source, selected) < 0 &&
        isOpen(source)
      );
    })
    .sort(compareSalesFlowSources)[0];
}

export function hasReceiptBalance(receipt: DeliveryReceiptRecord, invoices: SalesInvoiceRecord[]) {
  const values = createDeliveryReceiptFormValuesFromRecord(receipt);
  return values.lineEntries.some((line) => {
    if (!line.itemCode.trim() && !line.name.trim()) return false;
    const invoiced = invoices
      .filter((invoice) => invoice.status === "Posted" || invoice.status === "Closed")
      .flatMap((invoice) => invoice.formValues?.lineItems ?? [])
      .filter(
        (item) =>
          item.refNo === receipt.transactionNo &&
          (item.sourceDeliveryReceiptLineId === line.id ||
            (!item.sourceDeliveryReceiptLineId &&
              item.itemCode === line.itemCode &&
              item.uom === line.uom &&
              values.lineEntries.filter((source) => source.itemCode === item.itemCode && source.uom === item.uom).length === 1)),
      )
      .reduce((sum, item) => sum + parseMoneyNumberInput(item.quantity), 0);
    return parseMoneyNumberInput(line.quantity) > invoiced + 0.000001;
  });
}
