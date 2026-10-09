"use client";

import type {
  AccountsPayableVoucherDataEntryTablesProps,
} from "@/app/src/types/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherDataEntryTableTypes";
import { AccountsPayableVoucherAccountingTable } from "@/app/src/ui/modules/accounts-payable/accounts-payable-voucher/entries/AccountsPayableVoucherAccountingTable";
import { AccountsPayableVoucherExpenseTable } from "@/app/src/ui/modules/accounts-payable/accounts-payable-voucher/entries/AccountsPayableVoucherExpenseTable";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";

export type { AccountsPayableVoucherPartyAddTarget } from "@/app/src/types/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherDataEntryTableTypes";

export function AccountsPayableVoucherDataEntryTables({
  canAddPartyName,
  onAddPartyName,
  page,
}: AccountsPayableVoucherDataEntryTablesProps) {
  return (
    <div className="grid gap-4">
      <ModuleSection number={4} title="Payable Details" flush collapsible>
        <AccountsPayableVoucherExpenseTable
          canAddPartyName={canAddPartyName}
          onAddPartyName={onAddPartyName}
          page={page}
          title="Payable Details"
        />
      </ModuleSection>
      <ModuleSection number={5} title="Accounting Entries" flush collapsible>
        <AccountsPayableVoucherAccountingTable
          canAddPartyName={canAddPartyName}
          onAddPartyName={onAddPartyName}
          page={page}
          title="Accounting Entries"
        />
      </ModuleSection>
    </div>
  );
}
