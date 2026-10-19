import { useCashAdvanceEmployeeOptions } from "@/app/src/products/books/hooks/party-management/useCashAdvanceEmployeeOptions";
import type { CashAdvanceEntrySectionProps } from "@/app/src/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { CashAdvanceDetailEntryTable } from "@/app/src/products/books/ui/cash-disbursement/cash-advance/entries/CashAdvanceDetailEntryTable";

export function CashAdvanceEntrySection({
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
