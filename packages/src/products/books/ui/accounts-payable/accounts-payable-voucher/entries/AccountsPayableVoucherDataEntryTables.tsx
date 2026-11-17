"use client";

import type {
  AccountsPayableVoucherDataEntryTablesProps,
} from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherDataEntryTableTypes";
import { AccountsPayableVoucherTotalsRowLabels } from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import {
  formatAccountsPayableVoucherSignedAmount,
  getAccountsPayableVoucherVisibleTotal,
} from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import { AccountsPayableVoucherAccountingTable } from "@gr8books/frontend/products/books/ui/accounts-payable/accounts-payable-voucher/entries/AccountsPayableVoucherAccountingTable";
import { AccountsPayableVoucherExpenseTable } from "@gr8books/frontend/products/books/ui/accounts-payable/accounts-payable-voucher/entries/AccountsPayableVoucherExpenseTable";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";

export type { AccountsPayableVoucherPartyAddTarget } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherDataEntryTableTypes";

export function AccountsPayableVoucherDataEntryTables({
  canAddPartyName,
  onAddPartyName,
  page,
}: AccountsPayableVoucherDataEntryTablesProps) {
  const { currency } = page.values;
  const totals = page.expenseTotals;

  return (
    <div className="grid gap-4">
      <TransactionSection number={4} title="Payable Details" flush collapsible>
        <AccountsPayableVoucherExpenseTable
          canAddPartyName={canAddPartyName}
          onAddPartyName={onAddPartyName}
          page={page}
          title="Payable Details"
        />
      </TransactionSection>
      <TransactionTotalsSummary
        title="AP Voucher Totals"
        customizationKey="accounts-payable-voucher:visible-totals"
        rows={[
          { label: AccountsPayableVoucherTotalsRowLabels.invoiceTotal, value: formatAccountsPayableVoucherSignedAmount(totals.grossAmount, currency) },
          { label: AccountsPayableVoucherTotalsRowLabels.vatIncluded, value: formatAccountsPayableVoucherSignedAmount(totals.vatAmount, currency) },
          // Withholding is a deduction, so it shows in parentheses.
          { label: AccountsPayableVoucherTotalsRowLabels.withholding, value: formatAccountsPayableVoucherSignedAmount(-totals.atcAmount, currency) },
        ]}
        totalLabel="Totals"
        totalValue={(visibleRowIds) =>
          formatAccountsPayableVoucherSignedAmount(
            getAccountsPayableVoucherVisibleTotal(totals, {
              invoiceTotal: visibleRowIds.includes(AccountsPayableVoucherTotalsRowLabels.invoiceTotal),
              withholding: visibleRowIds.includes(AccountsPayableVoucherTotalsRowLabels.withholding),
            }),
            currency,
          )
        }
      />
      <TransactionSection number={5} title="Accounting Entries" flush collapsible>
        <AccountsPayableVoucherAccountingTable
          canAddPartyName={canAddPartyName}
          onAddPartyName={onAddPartyName}
          page={page}
          title="Accounting Entries"
        />
      </TransactionSection>
    </div>
  );
}
