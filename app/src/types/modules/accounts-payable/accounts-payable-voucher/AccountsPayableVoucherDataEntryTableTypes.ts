import type { useAccountsPayableVoucherFormPage } from "@/app/src/hooks/modules/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucherFormPage";
import type { ReactNode } from "react";

export type AccountsPayableVoucherPartyAddTarget = { kind: "expense"; id: string } | { kind: "accounting"; id: string };

export type AccountsPayableVoucherDataEntryTablesProps = {
  canAddPartyName: boolean;
  onAddPartyName: (target: AccountsPayableVoucherPartyAddTarget, suggestedPartyName?: string) => void;
  page: ReturnType<typeof useAccountsPayableVoucherFormPage>;
};

export type AccountsPayableVoucherDataEntryPanelProps = AccountsPayableVoucherDataEntryTablesProps & {
  title: ReactNode;
};

export type AccountsPayableVoucherEntryView = "expense" | "accounting";
