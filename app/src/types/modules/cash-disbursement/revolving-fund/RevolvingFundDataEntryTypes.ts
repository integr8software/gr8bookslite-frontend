import type { ReactNode } from "react";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import type { AlphanumericTaxCode } from "@/app/src/types/shared/tax/AlphanumericTaxCodeTypes";
import type {
  RevolvingFundActionPageState,
  RevolvingFundFormErrors,
  RevolvingFundItem,
  RevolvingFundAccountingEntry,
  RevolvingFundItemUpdater,
  RevolvingFundOpenDisbursementTypeDrawerHandler,
  RevolvingFundOpenResponsibilityCenterDrawerHandler,
  RevolvingFundOpenSupplierDrawerHandler,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";

export type RevolvingFundEntryView = "items" | "accounting";

export type FundDetailsEntryColumnId =
  | "disbursementType"
  | "particulars"
  | "amount"
  | "supplierName"
  | "supplierCode"
  | "vatType"
  | "vatPercent"
  | "netAmount"
  | "vatAmount"
  | "date"
  | "ewtCode"
  | "ewtPercent"
  | "ewtAmount"
  | "disburseAmount"
  | "responsibilityCenterCode"
  | "responsibilityCenterName";

export type RevolvingFundAccountingColumnId =
  | "accountCode"
  | "accountTitle"
  | "debit"
  | "credit"
  | "partyCode"
  | "partyName"
  | "particulars";

export type RevolvingFundDetailEntryTableProps = {
  disbursementTypeOptions: AppAdvancedDropdownOption[];
  ewtOptions: AppAdvancedDropdownOption[];
  errors: RevolvingFundFormErrors;
  isReadonly: boolean;
  items: RevolvingFundItem[];
  canAddDisbursementType?: boolean;
  canAddResponsibilityCenter?: boolean;
  canAddSupplier?: boolean;
  onAddItems: (count: number) => void;
  onClearItems: () => void;
  onDuplicateItem: (rowId: string) => void;
  onInsertItem: (rowId: string, position: "above" | "below") => void;
  onMoveItem: (fromRowId: string, toRowId: string) => void;
  onRemoveItem: (rowId: string) => void;
  onUpdateItems: (items: RevolvingFundItem[]) => void;
  onUpdateItem: RevolvingFundItemUpdater;
  onOpenDisbursementTypeDrawer?: RevolvingFundOpenDisbursementTypeDrawerHandler;
  onOpenResponsibilityCenterDrawer?: RevolvingFundOpenResponsibilityCenterDrawerHandler;
  onOpenSupplierDrawer?: RevolvingFundOpenSupplierDrawerHandler;
  onDisbursementTypeLookupOpen?: () => void;
  onDisbursementTypeSearchChange?: (search: string) => void;
  onResponsibilityCenterLookupOpen?: () => void;
  onResponsibilityCenterSearchChange?: (search: string) => void;
  onSupplierLookupOpen?: () => void;
  onSupplierSearchChange?: (search: string) => void;
  onTaxLookupOpen?: () => void;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  remarks: string;
  supplierOptions: AppAdvancedDropdownOption[];
  totals: RevolvingFundActionPageState["totals"];
  taxCodes: AlphanumericTaxCode[];
  title: ReactNode;
  vatOptions: AppAdvancedDropdownOption[];
};

export type RevolvingFundAccountingEntryTableProps = {
  rows: RevolvingFundAccountingEntry[];
  title: ReactNode;
  totalCredit: number;
  totalDebit: number;
  variance: number;
};
