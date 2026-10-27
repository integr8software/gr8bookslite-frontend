"use client";

import type {
  AccountsPayableVoucherDataEntryTablesProps,
} from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherDataEntryTableTypes";
import { formatAccountsPayableVoucherAmount } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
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
        rows={[
          { label: "Invoice Total", value: `${page.values.currency} ${formatAccountsPayableVoucherAmount(page.expenseTotals.grossAmount)}` },
          { label: "VAT (Included)", value: `${page.values.currency} ${formatAccountsPayableVoucherAmount(page.expenseTotals.vatAmount)}` },
          { label: "Withholding Amount", value: `− ${page.values.currency} ${formatAccountsPayableVoucherAmount(page.expenseTotals.atcAmount)}` },
        ]}
        totalLabel="Net Payable"
        totalValue={`${page.values.currency} ${formatAccountsPayableVoucherAmount(page.expenseTotals.totalAmountDue)}`}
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
