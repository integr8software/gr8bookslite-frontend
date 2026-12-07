import { FundMaintenanceHref } from "@gr8books/frontend/products/books/constants/financial-maintenance/fund-maintenance/FundMaintenanceConstants";
import { CashAndCheckReleaseHref } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-and-check-release/CashAndCheckReleaseConstants";
import { CashVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { PcfRfCountSheetAddHref, PcfRfCountSheetHref } from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import {
  getPettyCashReplenishmentViewLink,
  PettyCashReplenishmentAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type { PcfRfCountSheetFundType } from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { getPettyCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import type { FundBalance, FundReference } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { FundSettlementCopySource } from "@gr8books/frontend/products/books/data/financial-maintenance/fund-maintenance/FundDocumentCopyFromData";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

/**
 * What differs between the Petty Cash and Revolving Fund processes: document names and the pages the chat opens.
 * Every rule is the same: the backend fund balance treats RF/RFR as it treats PCV/PCR.
 */
export type FundProcessConfig = {
  fundType: PcfRfCountSheetFundType;
  /** Chat name of the whole process, e.g. "Petty Cash Process". */
  processLabel: string;
  /** Lowercase fund name used in chat prompts, e.g. "petty cash fund". */
  fundLabel: string;
  voucherCode: "PCV" | "RF";
  voucherLabel: string;
  replenishmentCode: "PCR" | "RFR";
  replenishmentLabel: string;
  getVoucherViewLink: (id: string) => string;
  getReplenishmentViewLink: (id: string) => string;
  replenishmentAddLink: string;
  /** Query keys the replenishment Add page reads to copy one voucher: [id, number]. */
  voucherSourceKeys: readonly [string, string];
  /** Query keys the CV/DV Add page reads to pay one replenishment: [id, number]. */
  replenishmentSourceKeys: readonly [string, string];
};

export const PettyCashFundProcess: FundProcessConfig = {
  fundType: "PETTY_CASH",
  processLabel: "Petty Cash Process",
  fundLabel: "petty cash fund",
  voucherCode: "PCV",
  voucherLabel: "Petty Cash Voucher",
  replenishmentCode: "PCR",
  replenishmentLabel: "Petty Cash Replenishment",
  getVoucherViewLink: getPettyCashVoucherViewLink,
  getReplenishmentViewLink: getPettyCashReplenishmentViewLink,
  replenishmentAddLink: PettyCashReplenishmentAddLink,
  voucherSourceKeys: ["sourcePcvId", "sourcePcvNo"],
  replenishmentSourceKeys: ["sourcePcrId", "sourcePcrNo"],
};

/** A chat choice for the next fund process step; `href` is the page it opens, `reply` what the chat says. */
export type PettyCashAssistantAction = { label: string; value: string; href: string; reply: string };

/** A fund document the chat can point to: id and number. */
export type PettyCashAssistantDocument = { id: string; transactionNo: string };

export type PettyCashAssistantFundDocuments = {
  /** Released PCVs a replenishment can still copy, with the amount still available. */
  replenishableVouchers: Array<PettyCashAssistantDocument & { availableAmount: number }>;
  /** PCVs of the fund waiting for approval. */
  vouchersForApproval: PettyCashAssistantDocument[];
  /** Approved PCVs whose cash the custodian has not released yet. */
  vouchersToRelease: PettyCashAssistantDocument[];
  /** PCRs of the fund waiting for approval. */
  replenishmentsForApproval: PettyCashAssistantDocument[];
  /** Approved PCRs not yet fully paid and received. */
  replenishmentsToPay: PettyCashAssistantDocument[];
  /** Approved count sheets of the fund whose shortage or overage is not settled by posted documents yet. */
  unsettledCountSheets: Array<PettyCashAssistantDocument & { countResult: string | null; overShortAmount: number }>;
  /** Count sheets whose shortage was written off and is not recovered yet: the amount a recovery receipt can still copy. */
  recoverableShortages: Array<PettyCashAssistantDocument & { amount: number }>;
};

export type PettyCashAssistantPermissions = {
  /** PCV or RF, per the fund process. */
  canCreateVoucher: boolean;
  /** PCR or RFR, per the fund process. */
  canCreateReplenishment: boolean;
  canCreateCv: boolean;
  canCreateDv: boolean;
  canCreateCountSheet: boolean;
  canCreateOr: boolean;
  canCreateAr: boolean;
  canCreateCr: boolean;
};

const ShownDocumentLimit = 3;

/** The action that continues in the chat with a new voucher for the chosen fund. */
export const NewFundVoucherActionValue = "__new_voucher__";

/**
 * Where a petty cash or revolving fund stands in the whole process and what the chat can open next. Every rule reads
 * the server fund balance (the same as Fund Maintenance) and the fund's documents; nothing is decided by the LLM.
 * Process: set up and fund → record vouchers (PCV/RF) → approve and release their cash → replenish (PCR/RFR) → pay the
 * replenishment (CV/DV) → count → increase or return → close.
 */
export function describeFundProcess(
  process: FundProcessConfig,
  fund: FundReference,
  balance: FundBalance,
  documents: PettyCashAssistantFundDocuments,
  permissions: PettyCashAssistantPermissions,
): { message: string; actions: PettyCashAssistantAction[] } {
  const money = (value: number) => formatCurrency(Number(value) || 0, fund.currencyCode || "PHP");
  const name = `${fund.fundName} (${fund.fundCode})`;
  const fundQuery = new URLSearchParams({ sourceFundId: fund.id }).toString();
  const actions: PettyCashAssistantAction[] = [];
  const lines: string[] = [];
  const openFundMaintenance: PettyCashAssistantAction = {
    label: "Open Fund Maintenance",
    value: "__open_fund__",
    href: FundMaintenanceHref,
    reply: `I’ll open Fund Maintenance. Open ${fund.fundCode} there for its balance, history, turnover and closure.`,
  };
  const openCashAndCheckRelease: PettyCashAssistantAction = {
    label: "Open Cash and Check Release",
    value: "__open_ccr__",
    href: CashAndCheckReleaseHref,
    reply: `I’ll open Cash and Check Release. Release the posted voucher’s cash or check to ${fund.custodian.name}.`,
  };
  const fundingActions = (purpose: "Fund" | "Increase") => [
    ...(permissions.canCreateCv
      ? [{
          label: `${purpose} through Cash Voucher`,
          value: `__${purpose.toLowerCase()}_cv__`,
          href: `${CashVoucherAddLink}?${fundQuery}`,
          reply: `I’ll prepare a Cash Voucher that ${purpose === "Fund" ? "establishes" : "increases"} ${fund.fundName}. Enter the amount for ${fund.custodian.name} and save.`,
        }]
      : []),
    ...(permissions.canCreateDv
      ? [{
          label: `${purpose} through Disbursement Voucher`,
          value: `__${purpose.toLowerCase()}_dv__`,
          href: `${DisbursementVoucherAddLink}?${fundQuery}`,
          reply: `I’ll prepare a Disbursement Voucher that ${purpose === "Fund" ? "establishes" : "increases"} ${fund.fundName}. Enter the amount and bank details, then save.`,
        }]
      : []),
  ];
  const receiptModules = (
      [
        ["OR", "Official Receipt", OfficialReceiptHref, permissions.canCreateOr],
        ["AR", "Acknowledgement Receipt", AcknowledgementReceiptHref, permissions.canCreateAr],
        ["CR", "Collection Receipt", CollectionReceiptHref, permissions.canCreateCr],
      ] as const
  ).filter(([, , , allowed]) => allowed);
  const returnActions = (purpose: string) =>
    receiptModules.map(([code, label, href]) => ({
        label: `${purpose} through ${label}`,
        value: `__return_${code.toLowerCase()}__`,
        href: `${href}/add?${fundQuery}`,
        reply: `I’ll prepare ${code === "CR" ? "a" : "an"} ${label} that copies the Fund Return of ${fund.fundName}. Check the amount ${fund.custodian.name} returns, then save.`,
      }));
  const countAction = (closure: boolean): PettyCashAssistantAction => ({
    label: closure ? "Final closure count" : "Count the fund",
    value: "__count_fund__",
    href: `${PcfRfCountSheetAddHref}?${new URLSearchParams({ fundType: process.fundType, fundId: fund.id, ...(closure ? { countPurpose: "CLOSURE" } : {}) })}`,
    reply: `I’ll open a PCF/RF Count Sheet for ${fund.fundName}${closure ? " with the Closure purpose" : ""}. Count the cash by denomination and review the variance before saving.`,
  });
  const openDocuments = (records: PettyCashAssistantDocument[], kind: "voucher" | "replenishment", verb: string) =>
    records.slice(0, ShownDocumentLimit).map((record) => ({
      label: `${verb} ${record.transactionNo}`,
      value: `__open_${(kind === "voucher" ? process.voucherCode : process.replenishmentCode).toLowerCase()}_${record.id}__`,
      href: kind === "voucher" ? process.getVoucherViewLink(record.id) : process.getReplenishmentViewLink(record.id),
      reply: `I’ll open ${record.transactionNo}. ${verb === "Release" ? "Use Release Cash once the custodian hands out the cash." : "Approve or disapprove it there."}`,
    }));

  // 1. Setup and funding.
  if (fund.status === "PENDING") {
    lines.push(`${name}, custodian ${fund.custodian.name}, is Pending: it is not funded yet, so no voucher can use it.`);
    if (balance.pendingFundingAmount > 0) {
      lines.push(`A funding payment of ${money(balance.pendingFundingAmount)} is in progress. Once its voucher is posted, release its cash or check in Cash and Check Release; the fund becomes Active when it is received.`);
      actions.push(openCashAndCheckRelease);
    } else {
      lines.push("Fund it with a Cash or Disbursement Voucher that copies the fund. If the fund already operated before setup, record its opening in Fund Maintenance (Fund Setup tab) instead.");
      actions.push(...fundingActions("Fund"));
    }
    actions.push(openFundMaintenance);
    return { message: lines.join("\n\n"), actions };
  }

  lines.push(
    `${name}, custodian ${fund.custodian.name} (${fund.status.replace(/_/g, " ")}): authorized ${money(balance.authorizedAmount)}, expected cash ${money(balance.expectedCashAmount)}, available ${money(balance.availableAmount)}.`,
  );
  if (fund.status === "SUSPENDED") lines.push("The fund is Suspended: new vouchers cannot use it until it is reactivated in Fund Maintenance.");
  if (balance.pendingFundingAmount > 0) lines.push(`An increase of ${money(balance.pendingFundingAmount)} is paid but not received yet.`);

  // 2. Vouchers: approval and Release Cash.
  if (documents.vouchersForApproval.length) {
    lines.push(`${documents.vouchersForApproval.length} ${process.voucherLabel}(s) wait for approval.`);
    actions.push(...openDocuments(documents.vouchersForApproval, "voucher", "Review"));
  }
  if (balance.reservedAmount > 0 || documents.vouchersToRelease.length) {
    lines.push(`${money(balance.reservedAmount)} is approved in vouchers whose cash is not released yet. Release Cash on each voucher when the custodian hands out the cash.`);
    actions.push(...openDocuments(documents.vouchersToRelease, "voucher", "Release"));
  }

  // 3. Replenishment.
  const unreplenished = balance.outstandingPaidAmount - balance.pendingReplenishmentAmount;
  if (unreplenished > 0) {
    lines.push(`${money(unreplenished)} of released vouchers is not in a replenishment yet.`);
    if (permissions.canCreateReplenishment) {
      for (const voucher of documents.replenishableVouchers.slice(0, ShownDocumentLimit)) {
        actions.push({
          label: `Replenish from ${voucher.transactionNo}`,
          value: `__replenish_${voucher.id}__`,
          href: `${process.replenishmentAddLink}?${new URLSearchParams({ [process.voucherSourceKeys[0]]: voucher.id, [process.voucherSourceKeys[1]]: voucher.transactionNo })}`,
          reply: `I’ll prepare a ${process.replenishmentLabel} that copies ${voucher.transactionNo} (${money(voucher.availableAmount)} available). Add the fund’s other released vouchers with Copy From, then review and save.`,
        });
      }
    }
  }

  // 4. Replenishment approval and payment.
  if (documents.replenishmentsForApproval.length) {
    lines.push(`${documents.replenishmentsForApproval.length} ${process.replenishmentLabel}(s) wait for approval.`);
    actions.push(...openDocuments(documents.replenishmentsForApproval, "replenishment", "Review"));
  }
  if (balance.pendingReplenishmentAmount > 0) {
    lines.push(
      documents.replenishmentsToPay.length
        ? `${money(balance.pendingReplenishmentAmount)} is in a replenishment that is not received yet. Pay the approved ${process.replenishmentCode} with a Cash or Disbursement Voucher that copies it, then release the cash or check.`
        : `${money(balance.pendingReplenishmentAmount)} is in a replenishment that is paid but not received yet. Release the voucher’s cash or check in Cash and Check Release.`,
    );
  }
  for (const replenishment of documents.replenishmentsToPay.slice(0, ShownDocumentLimit)) {
    const query = new URLSearchParams({
      [process.replenishmentSourceKeys[0]]: replenishment.id,
      [process.replenishmentSourceKeys[1]]: replenishment.transactionNo,
    }).toString();
    if (permissions.canCreateCv) {
      actions.push({
        label: `Pay ${replenishment.transactionNo} through Cash Voucher`,
        value: `__pay_cv_${replenishment.id}__`,
        href: `${CashVoucherAddLink}?${query}`,
        reply: `I’ll prepare a Cash Voucher that pays ${replenishment.transactionNo}. Review the copied lines and save, then release the cash to the custodian.`,
      });
    }
    if (permissions.canCreateDv) {
      actions.push({
        label: `Pay ${replenishment.transactionNo} through Disbursement Voucher`,
        value: `__pay_dv_${replenishment.id}__`,
        href: `${DisbursementVoucherAddLink}?${query}`,
        reply: `I’ll prepare a Disbursement Voucher that pays ${replenishment.transactionNo}. Review the copied lines and bank details, save, then release the check.`,
      });
    }
  }
  // Paid but not received: release the voucher's cash or check. An unpaid approved replenishment has nothing to release yet.
  if (balance.pendingFundingAmount > 0 || (balance.pendingReplenishmentAmount > 0 && !documents.replenishmentsToPay.length)) {
    actions.push(openCashAndCheckRelease);
  }
  if (balance.unencashedCheckAmount > 0) {
    lines.push(`${money(balance.unencashedCheckAmount)} in released funding or replenishment checks is not encashed yet, so it is not spendable.`);
  }

  // 5. Count, size changes and closure.
  for (const sheet of documents.unsettledCountSheets) {
    const variance = sheet.countResult === "SHORTAGE" ? "a shortage" : "an overage";
    lines.push(
      `${sheet.transactionNo} counted ${variance} of ${money(Math.abs(sheet.overShortAmount))} that is not settled yet. Open it to see what settles it; the fund cannot close while it is unsettled.`,
    );
    // The Journal Voucher that recognizes an overage credits the fund's Cash Over account; its Copy From stays disabled without one.
    if (sheet.countResult === "OVERAGE" && !fund.cashOverAccount) {
      lines.push(`Set the Cash Over account of ${fund.fundCode} in Fund Maintenance first: the Journal Voucher that recognizes the overage credits it.`);
    }
  }
  actions.push(
    ...documents.unsettledCountSheets.slice(0, ShownDocumentLimit).map((sheet) => ({
      label: `Settle ${sheet.transactionNo}`,
      value: `__open_count_sheet_${sheet.id}__`,
      href: `${PcfRfCountSheetHref}/view/${sheet.id}`,
      reply: `I’ll open ${sheet.transactionNo}. Its Discrepancy Settlement section shows what is recognized, returned or kept, and what is still pending.`,
    })),
  );
  // Recovery is a suggestion only: a written-off shortage is already settled (decision 2026-12-04).
  const recoverable = documents.recoverableShortages[0];
  for (const sheet of documents.recoverableShortages) {
    lines.push(
      `${money(sheet.amount)} of the ${sheet.transactionNo} shortage is written off. Optional: if ${fund.custodian.name} repays it, record a receipt copied from ${sheet.transactionNo} to restore the fund.`,
    );
  }
  if (recoverable) {
    actions.push(
      ...receiptModules.map(([code, label, href]) => ({
          label: `Recover ${recoverable.transactionNo} through ${label}`,
          value: `__recover_${code.toLowerCase()}_${recoverable.id}__`,
          href: `${href}/add`,
          reply: `I’ll open ${code === "CR" ? "a" : "an"} ${label}. Use Copy From → ${FundSettlementCopySource} and choose ${recoverable.transactionNo}, then select the account the shortage was written off to.`,
        })),
    );
  }
  if (balance.excessCashAmount > 0) {
    lines.push(`${money(balance.excessCashAmount)} of counted overage waits to be returned or retained on its count sheet.`);
  }
  if (balance.pendingReturnAmount > 0) lines.push(`${money(balance.pendingReturnAmount)} in fund return receipts is not posted yet.`);

  if (fund.status === "FOR_CLOSURE") {
    lines.push(
      "Closure is in progress. The fund closes only when: the final Closure count sheet is approved; authorized and remaining cash are both zero after the return; every count sheet is settled; and no funding, replenishment, return or voucher is still pending. Then close it in Fund Maintenance.",
    );
    if (permissions.canCreateCountSheet) actions.push(countAction(true));
    if (balance.expectedCashAmount > 0) actions.push(...returnActions("Return remaining cash"));
  } else {
    if (lines.length === 1) lines.push("Nothing is pending: every released voucher is replenished.");
    if (permissions.canCreateVoucher && fund.status === "ACTIVE") {
      actions.push({
        label: `New ${process.voucherLabel}`,
        value: NewFundVoucherActionValue,
        href: "",
        reply: `Let’s record a ${process.voucherLabel} paid from ${fund.fundName}.`,
      });
    }
    if (permissions.canCreateCountSheet) actions.push(countAction(false));
    if (fund.status === "ACTIVE") actions.push(...fundingActions("Increase"));
    actions.push(...returnActions("Return (decrease)"));
  }
  actions.push(openFundMaintenance);

  return { message: lines.join("\n\n"), actions };
}
