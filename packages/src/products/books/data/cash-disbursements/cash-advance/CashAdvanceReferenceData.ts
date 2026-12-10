import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/official-receipt/OfficialReceiptConstants";
import { getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import { formatCashAdvanceAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettlementTypes";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
const moduleNames = { CV: "Cash Voucher", DV: "Disbursement Voucher", AR: "Acknowledgement Receipt", CR: "Collection Receipt", OR: "Official Receipt" } as const;

export function createCashAdvanceJournalReferenceRow(journal: { id: string; number: string; documentDate: string; amount: string | number | null }): ModuleReferenceRow {
  return {
    moduleRefNo: journal.number,
    sourceModule: "Journal Voucher",
    amount: journal.amount == null ? "Unavailable" : formatCashAdvanceAmount(Number(journal.amount)),
    referenceDate: formatTransactionDisplayDate(journal.documentDate),
    href: `${JournalVoucherHref}/view/${journal.id}`,
  };
}

export function findCashAdvanceReimbursementJournal(summary: SettlementSummary | null | undefined, journalNo: string) {
  const journals = summary?.journalVouchers?.filter((journal) => journal.status === "POSTED") ?? [];
  if (journalNo) return journals.find((journal) => journal.number.trim().toUpperCase() === journalNo.toUpperCase());
  // Older reimbursements store the Cash Advance reference. Use its posted liquidation.
  return journals.find((journal) => journal.id === summary?.reimbursementJournalId) ?? journals.reverse().find((journal) =>
    summary?.documents.some((document) => document.purpose === "ADVANCE_RELEASE" && document.effective &&
      (journal.sources?.some((source) => document.type === source.type && document.documentId === source.documentId) ||
        (document.type === journal.sourceType && document.documentId === journal.sourceDocumentId))));
}

function documentHref(document: Pick<SettlementSummary["documents"][number], "type" | "documentId">) {
  switch (document.type) {
    case "CV": return getCashVoucherViewLink(document.documentId);
    case "DV": return getDisbursementVoucherViewLink(document.documentId);
    case "AR": return `${AcknowledgementReceiptHref}/view/${document.documentId}`;
    case "CR": return `${CollectionReceiptHref}/view/${document.documentId}`;
    case "OR": return `${OfficialReceiptHref}/view/${document.documentId}`;
  }
}

/**
 * Linked documents plus release vouchers that do not count yet: pending (Draft / For Approval) and posted CVs/DVs
 * waiting for their cash or checks to be released. Awaiting vouchers already linked stay as their linked row.
 */
function getCashAdvanceProcessDocuments(summary: SettlementSummary) {
  const linked = new Set(summary.documents.map((document) => `${document.type}:${document.documentId}`));
  const asRelease = <T,>(document: T) => ({ ...document, purpose: "ADVANCE_RELEASE" as const });
  return [
    ...summary.documents,
    ...(summary.pendingReleaseDocuments ?? []).map(asRelease),
    ...(summary.awaitingCheckReleaseDocuments ?? [])
      .filter((document) => !linked.has(`${document.type}:${document.documentId}`))
      .map(asRelease),
  ];
}

export function createCashAdvanceReferenceRows(summary: SettlementSummary, includeCashAdvance = false): ModuleReferenceRow[] {
  const documents = getCashAdvanceProcessDocuments(summary);
  const rows: ModuleReferenceRow[] = includeCashAdvance && summary.id && summary.transactionNo ? [{ moduleRefNo: summary.transactionNo, sourceModule: "Cash Advance", amount: formatCashAdvanceAmount(Number(summary.amounts.requested)), referenceDate: summary.documentDate ? formatTransactionDisplayDate(summary.documentDate) : "Unavailable", href: getCashAdvanceViewLink(summary.id) }] : [];
  // References describe the document links, including documents that are not posted.
  const documentRow = (document: typeof documents[number]): ModuleReferenceRow => ({
    moduleRefNo: document.number ?? `${document.type} #${document.documentId}`,
    sourceModule: moduleNames[document.type],
    amount: formatCashAdvanceAmount(Number(document.amount)),
    referenceDate: document.documentDate ? formatTransactionDisplayDate(document.documentDate) : "Unavailable",
    href: documentHref(document),
  });
  rows.push(...documents.filter((document) => document.purpose === "ADVANCE_RELEASE").map(documentRow));
  rows.push(...(summary.journalVouchers ?? []).map(createCashAdvanceJournalReferenceRow));
  rows.push(...documents.filter((document) => document.purpose !== "ADVANCE_RELEASE").map(documentRow));
  return Array.from(new Map(rows.map((row) => [row.href ?? row.moduleRefNo, row])).values());
}

export function createCashAdvanceWorkflowStages(summary: SettlementSummary, pendingOutcome?: "For Refund" | "For Reimbursement" | null) {
  const documents = getCashAdvanceProcessDocuments(summary);
  const uniqueDocuments = Array.from(new Map(documents.map((document) => [`${document.type}:${document.documentId}`, document])).values());
  const documentReference = (document: typeof uniqueDocuments[number]) => ({
    label: `${moduleNames[document.type]} ${document.number ?? `#${document.documentId}`} · ${summary.currencyCode} ${formatCashAdvanceAmount(Number(document.amount))} · ${document.status}`,
    href: documentHref(document),
    documentNo: document.number ?? `${document.type} #${document.documentId}`,
    moduleLabel: moduleNames[document.type],
  });
  const releases = uniqueDocuments.filter((document) => document.purpose === "ADVANCE_RELEASE").map(documentReference);
  const liquidations = Array.from(new Map((summary.journalVouchers ?? []).map((journal) => [journal.id, journal])).values()).map((journal) => ({
    label: `Journal Voucher ${journal.number} · ${journal.amount == null ? "Amount unavailable" : `${summary.currencyCode} ${formatCashAdvanceAmount(Number(journal.amount))}`} · ${journal.status}`,
    href: `${JournalVoucherHref}/view/${journal.id}`,
    documentNo: journal.number,
    moduleLabel: "Journal Voucher",
  }));
  const settlements = uniqueDocuments.filter((document) => document.purpose !== "ADVANCE_RELEASE").map((document) => {
    const reference = documentReference(document);
    return { ...reference, label: `${document.purpose === "REFUND" ? "Refund" : "Reimbursement"} · ${reference.label}` };
  });
  const hasRefund = uniqueDocuments.some((document) => document.purpose === "REFUND");
  const hasReimbursement = uniqueDocuments.some((document) => document.purpose === "REIMBURSEMENT");
  const outcome = settlements.length === 0 && pendingOutcome ? pendingOutcome : summary.outcome;
  const stage = (code: string, label: string, references: Array<{ label: string; href: string; documentNo: string; moduleLabel: string }>) => ({
    code,
    label: references.length === 1 ? references[0].moduleLabel : label,
    documentNo: references.length === 1 ? references[0].documentNo : references.length ? `${references.length} transactions` : undefined,
    href: references.length === 1 ? references[0].href : undefined,
    references,
  });
  return [
    stage("RELEASE", "Release (CV/DV)", releases),
    stage("LIQUIDATION", "Liquidation (JV)", liquidations),
    // An unposted liquidation JV previews its own outcome until settlement documents exist.
    stage("SETTLEMENT", hasRefund && hasReimbursement ? "Settlement" : hasRefund || outcome === "For Refund" ? "Return Fund (AR/CR/OR)" : hasReimbursement || outcome === "For Reimbursement" ? "Reimbursement (CV/DV)" : "Settlement", settlements),
  ];
}

export function sortCashAdvanceReferenceRows(rows: ModuleReferenceRow[], summary?: SettlementSummary | null): ModuleReferenceRow[] {
  if (!summary) return rows;
  const key = (row: ModuleReferenceRow) => `${row.sourceModule ?? ""}:${row.moduleRefNo}`.toUpperCase();
  const order = new Map(createCashAdvanceReferenceRows(summary, true).map((row, index) => [key(row), index]));
  return [...rows].sort((left, right) =>
    (order.get(key(left)) ?? Number.MAX_SAFE_INTEGER) - (order.get(key(right)) ?? Number.MAX_SAFE_INTEGER));
}

