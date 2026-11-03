import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { formatCashAdvanceAmount } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
const moduleNames = { CV: "Cash Voucher", DV: "Disbursement Voucher", AR: "Acknowledgement Receipt", CR: "Collection Receipt", OR: "Official Receipt" } as const;

function documentHref(document: Pick<SettlementSummary["documents"][number], "type" | "documentId">) {
  switch (document.type) {
    case "CV": return getCashVoucherViewLink(document.documentId);
    case "DV": return getDisbursementVoucherViewLink(document.documentId);
    case "AR": return `${AcknowledgementReceiptHref}/view/${document.documentId}`;
    case "CR": return `${CollectionReceiptHref}/view/${document.documentId}`;
    case "OR": return `${OfficialReceiptHref}/view/${document.documentId}`;
  }
}

export function createCashAdvanceReferenceRows(summary: SettlementSummary, includeCashAdvance = false): ModuleReferenceRow[] {
  const documents = [
    ...summary.documents,
    ...(summary.pendingReleaseDocuments ?? []),
  ];
  const rows: ModuleReferenceRow[] = includeCashAdvance && summary.id && summary.transactionNo ? [{ moduleRefNo: summary.transactionNo, sourceModule: "Cash Advance", amount: formatCashAdvanceAmount(Number(summary.amounts.requested)), referenceDate: summary.documentDate ? formatTransactionDisplayDate(summary.documentDate) : "Unavailable", href: getCashAdvanceViewLink(summary.id) }] : [];
  rows.push(...documents.flatMap((document) => {
    const missingDocument = document.status === "MISSING";
    const rows: ModuleReferenceRow[] = [{
      moduleRefNo: document.number ?? `${document.type} #${document.documentId}`,
      sourceModule: moduleNames[document.type],
      amount: missingDocument ? "Unavailable" : formatCashAdvanceAmount(Number(document.amount)),
      referenceDate: document.documentDate ? formatTransactionDisplayDate(document.documentDate) : "Unavailable",
      href: missingDocument ? undefined : documentHref(document),
    }];
    if (document.type === "CV" || document.type === "DV") {
      rows.push(...(summary.journalVouchers ?? [])
        .filter((journal) => journal.sourceType === document.type && journal.sourceDocumentId === document.documentId)
        .map((journal) => ({
          moduleRefNo: journal.number,
          sourceModule: "Journal Voucher",
          amount: journal.amount == null ? "Unavailable" : formatCashAdvanceAmount(Number(journal.amount)),
          referenceDate: formatTransactionDisplayDate(journal.documentDate),
          href: `${JournalVoucherHref}/view/${journal.id}`,
        })));
    }
    return rows;
  }));
  return Array.from(new Map(rows.map((row) => [row.href ?? row.moduleRefNo, row])).values());
}

