import { PurchaseJournalVatTypeOptions } from "@gr8books/frontend/products/books/constants/purchasing/purchase-journal/PurchaseJournalConstants";
import {
  createBlankPurchaseJournalAccountingEntry,
  formatPurchaseJournalAmount,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-journal/PurchaseJournalData";
import type { AccountingEntryTotals } from "@gr8books/frontend/products/books/types/accounting/AccountingEntryTypes";
import type { PurchaseJournalAccountingEntry } from "@gr8books/frontend/products/books/types/purchasing/purchase-journal/PurchaseJournalTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { AccountingEntryTable } from "@gr8books/frontend/products/books/ui/transactions/accounting-entries/AccountingEntryTable";

type PurchaseJournalEntrySectionProps = {
  accountOptions: (AppAdvancedDropdownOption & { accountCode?: string; accountTitle?: string })[];
  error?: string;
  isReadonly: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  rows: PurchaseJournalAccountingEntry[];
  onRowsChange: (rows: PurchaseJournalAccountingEntry[]) => void;
};

const VisibleColumnIds = ["accountTitle", "debit", "credit", "partyName", "vatType", "particulars"] as const;
const ColumnIds = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyName",
  "vatType",
  "atcCode",
  "responsibilityCenter",
  "particulars",
  "refNo",
] as const;

export function PurchaseJournalEntrySection({
  accountOptions,
  error,
  isReadonly,
  partyOptions,
  responsibilityCenterOptions,
  rows,
  onRowsChange,
}: PurchaseJournalEntrySectionProps) {
  return (
    <AccountingEntryTable
      tableKey="purchase-journal"
      createBlankRow={createBlankPurchaseJournalAccountingEntry}
      columnIds={ColumnIds}
      description="Record the purchase journal accounting distribution."
      error={error}
      fieldOptions={{
        accountTitle: accountOptions,
        partyName: partyOptions,
        vatType: PurchaseJournalVatTypeOptions,
        responsibilityCenter: responsibilityCenterOptions,
      }}
      isReadonly={isReadonly}
      readOnlyFields={["accountCode"]}
      rows={rows}
      visibleColumnIds={VisibleColumnIds}
      onFieldChange={(_row, columnId, value) => {
        if (columnId === "accountTitle") {
          const account = accountOptions.find((option) => String(option.value) === value);
          return {
            accountCode: account?.accountCode ?? value,
            accountTitle: account?.accountTitle ?? account?.name ?? value,
          };
        }
        if (columnId === "partyName") {
          const party = partyOptions.find((option) => String(option.value) === value);
          return { partyCode: value, partyName: party?.name ?? value };
        }
        if (columnId === "responsibilityCenter") {
          const center = responsibilityCenterOptions.find((option) => String(option.value) === value);
          return { responsibilityCenter: center?.name ?? value };
        }
        return undefined;
      }}
      onRowsChange={onRowsChange}
    />
  );
}

export function PurchaseJournalTotalsSummary({ currency, totals }: { currency: string; totals: AccountingEntryTotals }) {
  const format = (value: number) => `${currency} ${formatPurchaseJournalAmount(value)}`;

  return (
    <TransactionTotalsSummary
      number={4}
      title="Purchase Journal Totals"
      rows={[
        { label: "Total Debit", value: format(totals.debit) },
        { label: "Total Credit", value: format(totals.credit) },
        { label: "Difference", value: format(Math.abs(totals.difference)) },
      ]}
      totalLabel="Total PJ Amount"
      totalValue={format(totals.debit)}
    />
  );
}
