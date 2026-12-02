import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { CashVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { getCashAdvanceSettlementActionState } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceSettlementActionData";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

/** A chat choice for the next settlement step; `href` is the page it opens, `reply` what the chat says. */
export type CashAdvanceAssistantSettlementAction = { label: string; value: string; href: string; reply: string };

const ReceiptLinks = { OR: OfficialReceiptHref, CR: CollectionReceiptHref, AR: AcknowledgementReceiptHref } as const;
const ReceiptLabels = { OR: "Official Receipt", CR: "Collection Receipt", AR: "Acknowledgement Receipt" } as const;
const PendingStatuses = new Set(["DRAFT", "FOR_APPROVAL", "FOR APPROVAL"]);

/**
 * Where a Cash Advance stands and what the chat can open next, from the server settlement summary (the same
 * summary and action rules as the Cash Advance page):
 * - not released: release it through a CV or DV;
 * - released, not liquidated: liquidation JV copied from a posted release;
 * - Exact: nothing to return or reimburse; close it when it is ready;
 * - For Refund (Return Fund): AR/CR/OR copying the refund;
 * - For Reimbursement: CV/DV copying the liquidation JV's reimbursement.
 */
export function describeCashAdvanceSettlement(
  summary: SettlementSummary,
  cashAdvance: { id: string; transactionNo: string; partyName: string },
): { message: string; actions: CashAdvanceAssistantSettlementAction[] } {
  const no = cashAdvance.transactionNo;
  const money = (value: string | undefined) => formatCurrency(Number(value) || 0, summary.currencyCode || "PHP");
  const amounts = summary.amounts;
  const state = getCashAdvanceSettlementActionState(summary);
  const actions: CashAdvanceAssistantSettlementAction[] = [];
  const lines: string[] = [];
  const openCashAdvance: CashAdvanceAssistantSettlementAction = {
    label: `Open ${no}`,
    value: "__open_ca__",
    href: getCashAdvanceViewLink(cashAdvance.id),
    reply: `I’ll open ${no}.`,
  };
  const warnings = [summary.classificationWarning, summary.reimbursementWarning, summary.historicalWarning].filter(Boolean) as string[];

  if (summary.lifecycle === "Closed") {
    return {
      message: `${no} (${cashAdvance.partyName}) is Closed: released ${money(amounts.released)}, liquidated ${money(amounts.liquidated)}, returned ${money(amounts.refunded)}, reimbursed ${money(amounts.reimbursed)}. Nothing is left to settle.`,
      actions: [openCashAdvance],
    };
  }

  lines.push(
    `${no} (${cashAdvance.partyName}): approved ${money(amounts.approved)}, released ${money(amounts.released)}, liquidated ${money(amounts.liquidated)}. Status: ${summary.settlementStatus || summary.displayStatus}.`,
  );

  const releaseQuery = new URLSearchParams({ sourceCaNo: no }).toString();
  const effectiveReleases = summary.documents.filter((document) => document.purpose === "ADVANCE_RELEASE" && document.effective);
  const pendingJournal = summary.journalVouchers.find((journal) => PendingStatuses.has(journal.status.trim().toUpperCase()));

  if (summary.outcome === "Exact") {
    lines.push("Liquidated exactly: the expenses equal the released cash, so there is nothing to return and nothing to reimburse.");
    lines.push(
      summary.canClose
        ? "It is ready to close. If Auto Close is on it closes by itself; otherwise close it on the Cash Advance page."
        : "Check the Cash Advance page for anything still pending (an unreleased remainder or a pending document) before it can close.",
    );
  } else if (summary.outcome === "For Refund") {
    lines.push(`Return Fund: the employee spent less than released and must return ${money(amounts.advanceOutstanding)}.`);
    if (state.pendingRefund) lines.push("A return receipt is already in progress. Post or cancel it on its receipt page.");
    for (const type of state.refundTypes) {
      actions.push({
        label: `Return through ${ReceiptLabels[type]}`,
        value: `__settle_${type.toLowerCase()}__`,
        href: `${ReceiptLinks[type]}/add?${new URLSearchParams({ sourceCaNo: no, settlement: "refund" })}`,
        reply: `I’ll prepare ${type === "AR" || type === "OR" ? "an" : "a"} ${ReceiptLabels[type]} for the ${money(amounts.advanceOutstanding)} that ${cashAdvance.partyName} returns on ${no}. Review the copied refund before saving.`,
      });
    }
    if (state.needsRefund && !state.pendingRefund && !state.refundTypes.length && !summary.classificationWarning) {
      lines.push("No return receipt is available to you: check the Cash Advance Settings refund receipt types and your receipt permissions.");
    }
  } else if (summary.outcome === "For Reimbursement") {
    lines.push(`Reimbursement: the employee spent more than released and is owed ${money(amounts.reimbursementOutstanding)}.`);
    if (state.pendingReimbursement) lines.push("A reimbursement voucher is already in progress. Post or cancel it on its voucher page.");
    if (state.showReimbursementActions && summary.reimbursementJournalId) {
      const query = new URLSearchParams({ sourceCaNo: no, sourceJvId: summary.reimbursementJournalId, settlement: "reimbursement" }).toString();
      for (const kind of state.reimbursementKinds) {
        const label = kind === "CV" ? "Cash Voucher" : "Disbursement Voucher";
        actions.push({
          label: `Reimburse through ${label}`,
          value: `__settle_${kind.toLowerCase()}__`,
          href: `${kind === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${query}`,
          reply: `I’ll prepare a ${label} that reimburses ${cashAdvance.partyName} ${money(amounts.reimbursementOutstanding)} for ${no}. Review the copied reimbursement before saving.`,
        });
      }
    }
  } else if (pendingJournal) {
    lines.push(`Liquidation JV ${pendingJournal.number} is still ${pendingJournal.status.toLowerCase().replace(/_/g, " ")}. Post or cancel it before settling.`);
    actions.push({
      label: `Open JV ${pendingJournal.number}`,
      value: "__open_jv__",
      href: `${JournalVoucherHref}/view/${pendingJournal.id}`,
      reply: `I’ll open Journal Voucher ${pendingJournal.number}.`,
    });
  } else if (effectiveReleases.length) {
    lines.push("Not liquidated yet. Liquidate it with a Journal Voucher copied from a posted release, then record the actual expenses.");
    for (const release of effectiveReleases.slice(0, 3)) {
      const number = release.number ?? release.documentId;
      actions.push({
        label: `Liquidate ${release.type} ${number}`,
        value: `__liquidate_${release.type.toLowerCase()}_${release.documentId}__`,
        href: `${JournalVoucherHref}/add?${new URLSearchParams({ sourceVoucherKind: release.type, sourceVoucherId: release.documentId, sourceVoucherNo: number })}`,
        reply: `I’ll prepare a liquidation Journal Voucher that copies ${release.type} ${number}. Add the actual expenses before saving.`,
      });
    }
  } else if (summary.pendingReleaseDocuments.length) {
    const pending = summary.pendingReleaseDocuments[0];
    lines.push(`Release ${pending.type} ${pending.number} is still ${pending.status.toLowerCase().replace(/_/g, " ")}. Post it (and release its checks for a DV) before liquidating.`);
  } else if (summary.awaitingCheckReleaseDocuments?.length) {
    lines.push("The release Disbursement Voucher is posted, but its checks are not all released yet. Release them in Payment / Check Release before liquidating.");
  } else {
    lines.push("Not released yet. Release the approved amount through a Cash Voucher or Disbursement Voucher first.");
    if (summary.permissions.canCreateCv) {
      actions.push({ label: "Release through Cash Voucher", value: "__release_cv__", href: `${CashVoucherAddLink}?${releaseQuery}`, reply: `I’ll prepare a Cash Voucher that releases ${no}. Review the copied advance before saving.` });
    }
    if (summary.permissions.canCreateDv) {
      actions.push({ label: "Release through Disbursement Voucher", value: "__release_dv__", href: `${DisbursementVoucherAddLink}?${releaseQuery}`, reply: `I’ll prepare a Disbursement Voucher that releases ${no}. Review the copied advance before saving.` });
    }
  }

  lines.push(...warnings);
  return { message: lines.join("\n\n"), actions: [...actions, openCashAdvance] };
}
