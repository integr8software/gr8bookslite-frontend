import { useCashAdvanceEmployeeOptions } from "@gr8books/frontend/products/books/hooks/party-management/useCashAdvanceEmployeeOptions";
import type { CashAdvanceEntrySectionProps } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { CashAdvanceDetailEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/entries/CashAdvanceDetailEntryTable";
import { CashAdvanceAccountingEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/entries/CashAdvanceAccountingEntryTable";

export function CashAdvanceEntrySection({
  rowApproval,
  accountCode = "",
  accountTitle = "",
  canAddDisbursementType,
  error,
  itemError,
  disbursementTypeError,
  isReadonly,
  onAddRows,
  onAddDisbursementType,
  onOpenItemResponsibilityCenterDrawer,
  onOpenItemPartyDrawer,
  onRowsChange,
  originalItems,
  releaseSection,
  remarks = "",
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
    <div className="grid gap-5">
      <CashAdvanceDetailEntryTable
        rowApproval={rowApproval}
        originalItems={originalItems}
        canAddDisbursementType={canAddDisbursementType}
        error={error}
        itemError={itemError}
        disbursementTypeError={disbursementTypeError}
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
      {releaseSection}
      <CashAdvanceAccountingEntryTable accountCode={accountCode} accountTitle={accountTitle} items={rows} remarks={remarks} />
    </div>
  );
}
