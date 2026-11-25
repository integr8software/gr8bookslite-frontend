"use client";

import { useState } from "react";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import { parseEmployeeCashAdvanceLimitText } from "@gr8books/frontend/products/books/validations/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitValidation";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { QuickAddDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/QuickAddDialog";

const PreviewNameCount = 5;

/** Applies one Cash Advance limit to every checked employee. Blank sets "no limit". */
export function EmployeeCashAdvanceLimitSetLimitDialog({
  employees,
  isPending,
  onClose,
  onApply,
}: {
  employees: EmployeeCashAdvanceLimit[];
  isPending: boolean;
  onClose: () => void;
  onApply: (limit: number | null) => Promise<void>;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const names = employees.slice(0, PreviewNameCount).map((employee) => employee.name);
  const remaining = employees.length - names.length;

  async function apply() {
    const parsed = parseEmployeeCashAdvanceLimitText(text);
    if (!parsed.success) {
      setError(parsed.error);
      return;
    }
    await onApply(parsed.value);
  }

  return (
    <QuickAddDialog
      className="module-settings-form"
      error={error}
      isOpen
      isPending={isPending}
      saveDisabled={employees.length === 0}
      title="Set Cash Advance Limit"
      onClose={onClose}
      onSave={apply}
    >
      <p className="text-sm text-darknavy/70">
        Applies to <span className="font-semibold text-darknavy">{employees.length}</span> selected{" "}
        {employees.length === 1 ? "employee" : "employees"}: {names.join(", ")}
        {remaining > 0 ? `, and ${remaining} more` : ""}.
      </p>
      <label className="grid gap-2">
        <span className="text-sm font-semibold text-darknavy">Cash Advance Limit</span>
        <MoneyNumberField
          autoFocus
          value={text}
          showZero={text.trim() !== ""}
          disabled={isPending}
          placeholder="Leave blank for no limit"
          onValueChange={(value) => {
            setText(value);
            setError("");
          }}
          className="h-11 rounded-md border border-darknavy/10 bg-white px-3 text-right text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-darknavy/5"
        />
      </label>
    </QuickAddDialog>
  );
}
