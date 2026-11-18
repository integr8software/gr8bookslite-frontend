import { useMemo, type CSSProperties } from "react";
import { useCashAdvanceEmployeeOptions } from "@gr8books/frontend/products/books/hooks/party-management/useCashAdvanceEmployeeOptions";
import { formatCashAdvanceAmount } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import type { CashAdvanceRecipientFieldsProps } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea, AppLimitedTextareaDefaultPlaceholder } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionReadOnlyFieldClassName,
} from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { CashAdvanceApprovalAmountField } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceApprovalAmountField";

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
  const formatOptionalAmount = (value: string) => (value.trim() ? formatCashAdvanceAmount(value) : "No limit");

  return (
    <TransactionSection
      collapsible
      number={3}
      title="Accountable Employee"
      className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields"
      style={{ "--transaction-form-label-width": "min(44%, 12rem)" } as CSSProperties}
    >
      <div className="grid min-w-0 items-start gap-x-6 gap-y-3 xl:grid-cols-2">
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
        <TransactionField compact controlId="ca-balance" label="Cash Advance Balance">
          <input id="ca-balance" value={values.partyCode ? formatOptionalAmount(values.cashAdvanceBalance) : ""} readOnly className={`${TransactionReadOnlyFieldClassName} text-right`} />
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
        <TransactionField compact controlId="ca-limit" label="Cash Advance Limit">
          <input id="ca-limit" value={values.partyCode ? formatOptionalAmount(values.cashAdvanceLimit) : ""} readOnly className={`${TransactionReadOnlyFieldClassName} text-right`} />
        </TransactionField>
        {rowApproval ? (
          <TransactionField compact label="Approved Amount" error={rowApproval.errors[approvalRowId]} className="xl:col-start-2">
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
  );
}
