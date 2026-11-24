import { useMemo, type CSSProperties } from "react";
import { useCashAdvanceEmployeeOptions } from "@gr8books/frontend/products/books/hooks/party-management/useCashAdvanceEmployeeOptions";
import type { CashAdvanceRecipientFieldsProps } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea, AppLimitedTextareaDefaultPlaceholder } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionField, TransactionFieldClassName } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { CashAdvanceApprovalAmountField } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceApprovalAmountField";
import {
  CashAdvanceLimitPlaceholder,
  CashAdvanceLimitStatusChip,
  CashAdvanceLimitSummary,
} from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceLimitSummary";
import { CashAdvanceLimitEvaluationStatusChip, CashAdvanceLimitExceptionPanel } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceLimitExceptionPanel";

/** One Cash Advance per accountable employee: the person responsible for the funds and the requested amount. */
export function CashAdvanceRecipientFields({
  values,
  errors,
  isReadonly,
  rowApproval,
  approvalRowId,
  responsibilityCenterOptions,
  onSelectRecipient,
  onUpdateField,
  onOpenRecipientDrawer,
  onOpenResponsibilityCenterDrawer,
  limitSummary,
  isLimitSummaryLoading,
  isLimitSummaryError,
  limitEvaluation,
}: CashAdvanceRecipientFieldsProps) {
  const { employeeOptions, isEmployeeOptionsLoading, isEmployeeOptionsError } = useCashAdvanceEmployeeOptions("cash-advance");
  const recipientOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = employeeOptions.map((employee) => ({ value: employee.partyCode, name: employee.partyName, label: employee.partyCode }));
    if (values.partyCode && !options.some((option) => option.value === values.partyCode)) {
      options.unshift({ value: values.partyCode, name: values.partyName, label: values.partyCode });
    }
    return options;
  }, [employeeOptions, values.partyCode, values.partyName]);
  const emptyMessage = isEmployeeOptionsLoading
    ? "Loading employees..."
    : isEmployeeOptionsError
      ? "Unable to load employees."
      : "No employees found.";

  return (
    // Accountable Employee (editable) and Limit Information (read-only) sit side by side on the same
    // grid as sections 1 and 2 (CashAdvanceDetailsFields): same column split, gap and equal row height.
    <div className="grid min-w-0 gap-2.5 xl:grid-cols-[minmax(0,0.45fr)_minmax(0,0.55fr)]">
      <TransactionSection
        collapsible
        number={3}
        title="Accountable Employee"
        className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields"
        style={{ "--transaction-form-label-width": "min(44%, 12rem)" } as CSSProperties}
      >
        <div className="grid min-w-0 gap-3">
          <TransactionField compact label="Employee Name" isRequired error={errors.partyCode ?? errors.partyName}>
            <AppAdvancedDropdown
              value={values.partyCode}
              options={recipientOptions}
              readOnly={isReadonly}
              className="w-full min-w-0"
              placeholder={isReadonly ? "" : "Select the employee accountable for the funds"}
              searchPlaceholder="Search Employee"
              emptyMessage={emptyMessage}
              addAction={!isReadonly ? { label: "Add Employee", onClick: onOpenRecipientDrawer } : undefined}
              onChange={(value) => {
                const previous = employeeOptions.find((employee) => employee.partyCode === values.partyCode);
                onSelectRecipient(employeeOptions.find((employee) => employee.partyCode === String(value ?? "")) ?? null, previous);
              }}
            />
          </TransactionField>
          <TransactionField compact label="Responsibility Center">
            <AppLookupDropdown
              value={values.responsibilityCenter}
              options={responsibilityCenterOptions}
              readOnly={isReadonly}
              placeholder={isReadonly ? "" : "Select Responsibility Center (optional)"}
              searchPlaceholder="Search Responsibility Center"
              addAction={!isReadonly ? { label: "Add Responsibility Center", onClick: onOpenResponsibilityCenterDrawer } : undefined}
              onChange={(value) => onUpdateField("responsibilityCenter", value)}
            />
          </TransactionField>
          <TransactionField compact controlId="ca-amount" label="Cash Advance Amount" isRequired error={errors.amount}>
            <MoneyNumberField
              id="ca-amount"
              value={values.amount}
              min="0"
              readOnly={isReadonly}
              onValueChange={(value) => onUpdateField("amount", value)}
              className={`${TransactionFieldClassName} text-right tabular-nums`}
              placeholder={isReadonly ? "" : "0.00"}
            />
          </TransactionField>
          <TransactionField compact controlId="ca-particulars" label="Purpose" error={errors.particulars}>
            <AppLimitedTextarea
              id="ca-particulars"
              name="particulars"
              maxLength={500}
              showCounter
              counterMode="remaining"
              counterPosition="below"
              value={values.particulars}
              readOnly={isReadonly}
              placeholder={isReadonly ? "" : AppLimitedTextareaDefaultPlaceholder}
              onChange={(event) => onUpdateField("particulars", event.target.value)}
              className={`${TransactionFieldClassName} min-h-20 max-w-full resize-y py-3`}
            />
          </TransactionField>
          {rowApproval ? (
            <TransactionField compact label="Approved Amount" error={rowApproval.errors[approvalRowId]}>
              <CashAdvanceApprovalAmountField
                employeeName={values.partyName}
                value={rowApproval.amounts[approvalRowId] ?? ""}
                error={rowApproval.errors[approvalRowId]}
                disabled={rowApproval.disabled}
                readOnly={rowApproval.readOnly}
                onChange={(value) => rowApproval.onChange(approvalRowId, value)}
              />
            </TransactionField>
          ) : null}
        </div>
      </TransactionSection>
      {/* Both independent limits: employee (all types) and the selected type (this employee). */}
      <TransactionSection
        collapsible
        number={4}
        title="Limit Information"
        actions={
          isReadonly ? (
            limitEvaluation ? <CashAdvanceLimitEvaluationStatusChip evaluation={limitEvaluation} /> : undefined
          ) : values.partyCode ? (
            <CashAdvanceLimitStatusChip summary={limitSummary ?? null} isLoading={isLimitSummaryLoading} isError={isLimitSummaryError} />
          ) : undefined
        }
      >
        {isReadonly ? (
          limitEvaluation ? (
            <CashAdvanceLimitExceptionPanel evaluation={limitEvaluation} />
          ) : (
            <p className="text-sm text-darknavy/60">No limit check is recorded for this Cash Advance.</p>
          )
        ) : values.partyCode ? (
          <CashAdvanceLimitSummary
            summary={limitSummary ?? null}
            isLoading={isLimitSummaryLoading}
            isError={isLimitSummaryError}
            hasCashAdvanceType={Boolean(values.cashAdvanceTypeId)}
          />
        ) : (
          <CashAdvanceLimitPlaceholder />
        )}
      </TransactionSection>
    </div>
  );
}
