import { createAccountsPayableVoucherExpenseLine } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import { normalizeExpenseLineUpdate } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherFormStateData";
import type { AccountsPayableVoucherExpenseLine } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { AiAssistantApvLine } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

/**
 * Expense lines for an APV opened from the AI assistant. Lines without an account or a positive gross amount are dropped;
 * the gross amount goes through the same normalization as typing it in the Gross Amount cell.
 */
export function createAccountsPayableVoucherAssistantExpenseLines(lines: readonly AiAssistantApvLine[]): AccountsPayableVoucherExpenseLine[] {
  return lines
    .filter((line) => (line.accountCode.trim() || line.accountName.trim()) && Number.isFinite(line.amount) && line.amount > 0)
    .map((line, index) =>
      normalizeExpenseLineUpdate(
        createAccountsPayableVoucherExpenseLine(index + 1, {
          expenseAccountId: line.accountId,
          expenseAccountCode: line.accountCode.trim(),
          expenseType: line.accountName.trim(),
          particulars: line.particulars.trim(),
        }),
        "amount",
        line.amount,
      ),
    );
}
