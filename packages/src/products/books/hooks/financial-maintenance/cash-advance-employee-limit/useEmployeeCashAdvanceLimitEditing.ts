"use client";

import { useState } from "react";
import {
  saveEmployeeCashAdvanceLimit,
  type EmployeeCashAdvanceLimit,
} from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import { parseEmployeeCashAdvanceLimitText } from "@gr8books/frontend/products/books/validations/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitValidation";
import { formatMoneyNumberDisplayValue } from "@gr8books/frontend/shared/utils/money.util";

export type EmployeeCashAdvanceLimitApplyResult = {
  saved: EmployeeCashAdvanceLimit[];
  failed: { employee: EmployeeCashAdvanceLimit; message: string }[];
};

const errorMessage = (cause: unknown, fallback: string) => (cause instanceof Error ? cause.message : fallback);

/**
 * Row selection, per-row inline limit editing (Edit → Save/Discard), and applying one limit to all checked employees.
 * `onSaved` receives every record the API saved so the list can update and refresh dependent queries.
 */
export function useEmployeeCashAdvanceLimitEditing({
  employees,
  onSaved,
}: {
  employees: EmployeeCashAdvanceLimit[];
  onSaved: (saved: EmployeeCashAdvanceLimit[]) => Promise<void> | void;
}) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [editingTexts, setEditingTexts] = useState<Record<string, string>>({});
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [savingIds, setSavingIds] = useState<Set<string>>(() => new Set());
  const [isApplying, setIsApplying] = useState(false);

  const selectedEmployees = employees.filter((employee) => selectedIds.has(employee.id));

  function toggleSelected(id: string, isSelected: boolean) {
    setSelection([id], isSelected);
  }

  function setSelection(ids: string[], isSelected: boolean) {
    setSelectedIds((current) => {
      const next = new Set(current);
      ids.forEach((id) => (isSelected ? next.add(id) : next.delete(id)));
      return next;
    });
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }

  function isEditing(id: string) {
    return id in editingTexts;
  }

  function startEdit(employee: EmployeeCashAdvanceLimit) {
    setEditingTexts((current) => ({ ...current, [employee.id]: formatMoneyNumberDisplayValue(employee.limit) }));
  }

  function setEditText(id: string, text: string) {
    setEditingTexts((current) => ({ ...current, [id]: text }));
    setRowErrors(({ [id]: _removed, ...rest }) => rest);
  }

  function cancelEdit(id: string) {
    setEditingTexts(({ [id]: _removed, ...rest }) => rest);
    setRowErrors(({ [id]: _removed, ...rest }) => rest);
  }

  async function saveRow(employee: EmployeeCashAdvanceLimit) {
    const parsed = parseEmployeeCashAdvanceLimitText(editingTexts[employee.id] ?? "");
    if (!parsed.success) {
      setRowErrors((current) => ({ ...current, [employee.id]: parsed.error }));
      return false;
    }
    if (parsed.value === employee.limit) {
      cancelEdit(employee.id);
      return true;
    }

    setSavingIds((current) => new Set(current).add(employee.id));
    try {
      const saved = await saveEmployeeCashAdvanceLimit(employee.id, parsed.value);
      cancelEdit(employee.id);
      await onSaved([saved]);
      return true;
    } catch (cause) {
      setRowErrors((current) => ({ ...current, [employee.id]: errorMessage(cause, "Could not save this limit.") }));
      return false;
    } finally {
      setSavingIds((current) => {
        const next = new Set(current);
        next.delete(employee.id);
        return next;
      });
    }
  }

  /** Saves one limit (blank = no limit) for every checked employee. Stops nothing on a single failure; reports each. */
  async function applyLimitToSelected(limit: number | null): Promise<EmployeeCashAdvanceLimitApplyResult> {
    const result: EmployeeCashAdvanceLimitApplyResult = { saved: [], failed: [] };
    if (isApplying || selectedEmployees.length === 0) return result;

    setIsApplying(true);
    try {
      for (const employee of selectedEmployees) {
        try {
          result.saved.push(await saveEmployeeCashAdvanceLimit(employee.id, limit));
        } catch (cause) {
          result.failed.push({ employee, message: errorMessage(cause, "Could not save.") });
        }
      }
      if (result.saved.length > 0) {
        // A bulk save replaces any open inline edit for the same employee.
        const savedIds = new Set(result.saved.map((employee) => employee.id));
        setEditingTexts((current) => Object.fromEntries(Object.entries(current).filter(([id]) => !savedIds.has(id))));
        await onSaved(result.saved);
      }
      return result;
    } finally {
      setIsApplying(false);
    }
  }

  return {
    applyLimitToSelected,
    cancelEdit,
    clearSelection,
    editingTexts,
    isApplying,
    isEditing,
    rowErrors,
    saveRow,
    savingIds,
    selectedEmployees,
    selectedIds,
    setEditText,
    setSelection,
    startEdit,
    toggleSelected,
  };
}

export type EmployeeCashAdvanceLimitEditing = ReturnType<typeof useEmployeeCashAdvanceLimitEditing>;
