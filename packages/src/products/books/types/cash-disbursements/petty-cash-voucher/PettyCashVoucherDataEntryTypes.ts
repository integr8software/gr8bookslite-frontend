import type { ReactNode } from "react";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type {
  PettyCashVoucherActionPageState,
  PettyCashVoucherFormErrors,
  PettyCashVoucherItem,
  PettyCashVoucherAccountingEntry,
  PettyCashVoucherItemUpdater,
  PettyCashVoucherOpenDisbursementTypeDrawerHandler,
  PettyCashVoucherOpenResponsibilityCenterDrawerHandler,
  PettyCashVoucherOpenSupplierDrawerHandler,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";

export type PettyCashVoucherEntryView = "items" | "accounting";

export type FundDetailsEntryColumnId =
  | "disbursementType"
  | "particulars"
  | "amount"
  | "supplierName"
  | "vatType"
  | "vatPercent"
  | "netAmount"
  | "vatAmount"
  | "date"
  | "atcCode"
  | "atcTreatment"
  | "atcPercent"
  | "atcAmount"
  | "disburseAmount"
  | "responsibilityCenterName";

export type PettyCashVoucherAccountingColumnId =
  | "accountCode"
  | "accountTitle"
  | "debit"
  | "credit"
  | "partyName"
  | "particulars";

export type PettyCashVoucherDetailEntryTableProps = {
  disbursementTypeOptions: AppAdvancedDropdownOption[];
  ewtOptions: AppAdvancedDropdownOption[];
  errors: PettyCashVoucherFormErrors;
  isReadonly: boolean;
  items: PettyCashVoucherItem[];
  onAddItems: (count: number) => void;
  onClearItems: () => void;
  onDuplicateItem: (rowId: string) => void;
  onInsertItem: (rowId: string, position: "above" | "below") => void;
  onMoveItem: (fromRowId: string, toRowId: string) => void;
  onRemoveItem: (rowId: string) => void;
  onUpdateItems: (items: PettyCashVoucherItem[]) => void;
  onUpdateItem: PettyCashVoucherItemUpdater;
  onOpenDisbursementTypeDrawer?: PettyCashVoucherOpenDisbursementTypeDrawerHandler;
  onOpenResponsibilityCenterDrawer?: PettyCashVoucherOpenResponsibilityCenterDrawerHandler;
  onOpenSupplierDrawer?: PettyCashVoucherOpenSupplierDrawerHandler;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  remarks: string;
  supplierOptions: AppAdvancedDropdownOption[];
  totals: PettyCashVoucherActionPageState["totals"];
  taxCodes: AlphanumericTaxCode[];
  title: ReactNode;
  vatOptions: AppAdvancedDropdownOption[];
};

export type PettyCashVoucherAccountingEntryTableProps = {
  rows: PettyCashVoucherAccountingEntry[];
  title: ReactNode;
  totalCredit: number;
  totalDebit: number;
  variance: number;
};
