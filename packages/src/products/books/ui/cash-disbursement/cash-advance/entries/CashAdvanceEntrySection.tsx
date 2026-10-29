import { useCashAdvanceEmployeeOptions } from "@gr8books/frontend/products/books/hooks/party-management/useCashAdvanceEmployeeOptions";
import type { CashAdvanceEntrySectionProps } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { CashAdvanceDetailEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/entries/CashAdvanceDetailEntryTable";

export function CashAdvanceEntrySection({
  canAddDisbursementType,
  error,
  isReadonly,
  onAddRows,
  onAddDisbursementType,
  onOpenItemResponsibilityCenterDrawer,
  onOpenItemPartyDrawer,
  onRowsChange,
  responsibilityCenterOptions = [],
  rows,
}: CashAdvanceEntrySectionProps) {
  const { employeeOptions } = useCashAdvanceEmployeeOptions("cash-advance");

  return (
    <CashAdvanceDetailEntryTable
      canAddDisbursementType={canAddDisbursementType}
      error={error}
      employeeOptions={employeeOptions}
      isReadonly={isReadonly}
      onAddRows={onAddRows}
      onAddDisbursementType={onAddDisbursementType}
      onOpenPartyDrawer={onOpenItemPartyDrawer}
      onOpenResponsibilityCenterDrawer={onOpenItemResponsibilityCenterDrawer}
      responsibilityCenterOptions={responsibilityCenterOptions}
      onRowsChange={onRowsChange}
      rows={rows}
    />
  );
}
