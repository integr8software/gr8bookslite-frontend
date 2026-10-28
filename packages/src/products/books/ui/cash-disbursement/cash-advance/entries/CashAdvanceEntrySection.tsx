import { useCashAdvanceEmployeeOptions } from "@gr8books/frontend/products/books/hooks/party-management/useCashAdvanceEmployeeOptions";
import type { CashAdvanceEntrySectionProps } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { CashAdvanceDetailEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/entries/CashAdvanceDetailEntryTable";

export function CashAdvanceEntrySection({
  error,
  isReadonly,
  onAddRows,
  onOpenItemResponsibilityCenterDrawer,
  onOpenItemPartyDrawer,
  onRowsChange,
  responsibilityCenterOptions = [],
  rows,
}: CashAdvanceEntrySectionProps) {
  const { employeeOptions } = useCashAdvanceEmployeeOptions("cash-advance");

  return (
    <CashAdvanceDetailEntryTable
      error={error}
      employeeOptions={employeeOptions}
      isReadonly={isReadonly}
      onAddRows={onAddRows}
      onOpenPartyDrawer={onOpenItemPartyDrawer}
      onOpenResponsibilityCenterDrawer={onOpenItemResponsibilityCenterDrawer}
      responsibilityCenterOptions={responsibilityCenterOptions}
      onRowsChange={onRowsChange}
      rows={rows}
    />
  );
}
