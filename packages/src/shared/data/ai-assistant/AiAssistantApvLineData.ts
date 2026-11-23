import type { AccountsPayableVoucherLookupAccount } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { AiAssistantApvLine, AiAssistantApvLineDraft } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

const AmountFormatter = new Intl.NumberFormat("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

let draftKeySequence = 0;

/** Blank row for the chat's APV lines form. */
export function createAssistantApvLineDraft(): AiAssistantApvLineDraft {
  draftKeySequence += 1;
  return { key: `apv-line-${draftKeySequence}`, accountId: "", accountCode: "", accountName: "", particulars: "", amount: "" };
}

/** Active APV posting accounts, as offered in the APV Account / Allocation column. */
export function getActiveAssistantApvAccounts(accounts: readonly AccountsPayableVoucherLookupAccount[]) {
  return accounts.filter((account) => account.status === "Active");
}

export function formatAssistantApvAmount(amount: number) {
  return AmountFormatter.format(amount);
}

export function formatAssistantApvLines(lines: readonly AiAssistantApvLine[]) {
  const total = lines.reduce((sum, line) => sum + line.amount, 0);
  const rows = lines.map(
    (line, index) =>
      `${index + 1}. ${[line.accountCode, line.accountName].filter(Boolean).join(" · ")} — ${line.particulars} — ${formatAssistantApvAmount(line.amount)}`,
  );

  return [...rows, `Total gross amount: ${formatAssistantApvAmount(total)}`].join("\n");
}
