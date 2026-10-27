import type { useAccountsPayableVoucherFormPage } from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucherFormPage";
import type { ReactNode } from "react";

export type AccountsPayableVoucherPartyAddTarget = { kind: "expense"; id: string } | { kind: "accounting"; id: string };

export type AccountsPayableVoucherDataEntryTablesProps = {
  canAddPartyName: boolean;
  onAddPartyName: (target: AccountsPayableVoucherPartyAddTarget) => void;
  page: ReturnType<typeof useAccountsPayableVoucherFormPage>;
};

export type AccountsPayableVoucherDataEntryPanelProps = AccountsPayableVoucherDataEntryTablesProps & {
  title: ReactNode;
};

export type AccountsPayableVoucherEntryView = "expense" | "accounting";
