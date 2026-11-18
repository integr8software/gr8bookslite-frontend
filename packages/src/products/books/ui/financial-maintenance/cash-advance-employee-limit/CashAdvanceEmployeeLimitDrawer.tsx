"use client";

import { useState } from "react";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import { CashAdvanceEmployeeLimitFields } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitFields";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { formatMoneyNumberDisplayValue } from "@gr8books/frontend/shared/utils/money.util";
import { CashAdvanceLimitTextSchema } from "@gr8books/frontend/products/books/validations/financial-maintenance/CashAdvanceLimitValidation";
import toast from "react-hot-toast";

export function CashAdvanceEmployeeLimitDrawer({
  employee,
  mode,
  onClose,
  onSave,
}: {
  employee: EmployeeCashAdvanceLimit;
  mode: "view" | "edit";
  onClose: () => void;
  onSave: (employee: EmployeeCashAdvanceLimit, limit: number | null) => Promise<boolean>;
}) {
  const [value, setValue] = useState(() => formatMoneyNumberDisplayValue(employee.limit));
  const [saving, setSaving] = useState(false);
  const isReadonly = mode === "view";

  async function save() {
    if (saving || isReadonly) {
      return;
    }

    const result = CashAdvanceLimitTextSchema.safeParse(value);
    if (!result.success) {
      toast.error(result.error.issues[0]?.message ?? "Enter a valid Cash Advance limit.");
      return;
    }

    setSaving(true);
    try {
      const saved = await onSave(employee, result.data);
      if (saved) {
        onClose();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModuleDrawer
      className="books-compact-drawer module-settings-form"
      description="Maintain this employee's company-wide Cash Advance limit."
      eyebrow="Employee Cash Advance Limits"
      title={`${mode === "view" ? "View" : "Edit"} Employee Cash Advance Limit`}
      isOpen
      isReadonly={isReadonly}
      isSaving={saving}
      onClose={onClose}
      maxWidthClassName="max-w-2xl"
      footer={
        <div className="flex w-full justify-end gap-2">
          <button type="button" className={moduleHeaderActionClassNames.secondary} disabled={saving} onClick={onClose}>
            {isReadonly ? "Close" : "Cancel"}
          </button>
          {!isReadonly && (
            <button type="button" className={moduleHeaderActionClassNames.primary} disabled={saving} onClick={() => void save()}>
              {saving ? "Saving..." : "Save Limit"}
            </button>
          )}
        </div>
      }
    >
      <CashAdvanceEmployeeLimitFields employee={employee} value={value} isReadonly={isReadonly} onChange={setValue} />
    </ModuleDrawer>
  );
}
