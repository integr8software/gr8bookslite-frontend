import { createDeliveryReceiptFormValuesFromRecord } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import type { DeliveryReceiptRecord } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import type { SalesInvoiceRecord } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

type Source = {
  id: string;
  /** Document date: DR documentDate, SI invoiceDate, SQ/SO prDate. */
  documentDate?: string | null;
  invoiceDate?: string | null;
  prDate?: string | null;
  branchUnitId?: number;
  partyName?: string;
  customerName?: string;
  partyCode?: string;
  customerCode?: string;
  /** Document number: DR/SI transactionNo, SQ/SO transNo, copy-from sourceNo. */
  transactionNo?: string | null;
  transNo?: string | null;
  sourceNo?: string | null;
  temporaryId?: string | null;
};

type SourceComparator = (left: Source, right: Source) => number;

// FIFO order: document date (calendar day), then record id. Same rule as the backend sales-flow-fifo.ts,
// so editing and re-approving a document does not move it behind newer documents.
function sourceDay(source: Source) {
  return (source.documentDate || source.invoiceDate || source.prDate || "").slice(0, 10);
}

export function compareSalesFlowSources(left: Source, right: Source) {
  const leftDay = sourceDay(left);
  const rightDay = sourceDay(right);
  if (leftDay !== rightDay) return leftDay < rightDay ? -1 : 1;
  const leftId = Number(left.id);
  const rightId = Number(right.id);
  return Number.isFinite(leftId) && Number.isFinite(rightId) ? leftId - rightId : left.id.localeCompare(right.id);
}

const numberCollator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** Natural number order: SI-0009 < SI-0010, SI-9 < SI-10. Same as the backend sales-document-number-order.ts. */
export function compareTransactionNumbers(left: string, right: string) {
  return numberCollator.compare(left, right);
}

function officialNumber(source: Source) {
  const number = (source.transactionNo || source.transNo || source.sourceNo || "").trim();
  return number && !number.includes("TMP-") && number !== source.temporaryId ? number : "";
}

/**
 * SI / DR FIFO order (2026-11-26): document date (calendar day), then official number (natural order), then id.
 * Same rule as the backend compareNumberedDocuments, so SI/DR number order = date order = FIFO order.
 * SQ and SO keep compareSalesFlowSources (date, then id).
 */
export function compareNumberedSalesFlowSources(left: Source, right: Source) {
  const leftDay = sourceDay(left);
  const rightDay = sourceDay(right);
  if (leftDay !== rightDay) return leftDay < rightDay ? -1 : 1;
  const leftNumber = officialNumber(left);
  const rightNumber = officialNumber(right);
  if (leftNumber && rightNumber) {
    const byNumber = compareTransactionNumbers(leftNumber, rightNumber);
    if (byNumber !== 0) return byNumber;
  }
  return compareSalesFlowSources(left, right);
}

export function earlierOpenSource<T extends Source>(
  sources: T[],
  selected: T,
  isOpen: (source: T) => boolean,
  compare: SourceComparator = compareSalesFlowSources,
) {
  return earlierOpenSources(sources, selected, isOpen, compare)[0];
}

/** Every older open source of the same party and branch, oldest first. */
export function earlierOpenSources<T extends Source>(
  sources: T[],
  selected: T,
  isOpen: (source: T) => boolean,
  compare: SourceComparator = compareSalesFlowSources,
) {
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
        compare(source, selected) < 0 &&
        isOpen(source)
      );
    })
    .sort(compare);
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
