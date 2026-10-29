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
  const { employeeOptions, isEmployeeOptionsLoading, isEmployeeOptionsError } = useCashAdvanceEmployeeOptions("cash-advance");
  const employeeEmptyMessage = isEmployeeOptionsLoading
    ? "Loading Employee Name options..."
    : isEmployeeOptionsError
      ? "Unable to load Employee Name options."
      : "No Employee Name options found.";

  return (
    <CashAdvanceDetailEntryTable
      canAddDisbursementType={canAddDisbursementType}
      error={error}
      employeeOptions={employeeOptions}
      employeeEmptyMessage={employeeEmptyMessage}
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
