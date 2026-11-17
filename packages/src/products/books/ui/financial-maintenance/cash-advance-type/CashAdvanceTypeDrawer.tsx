"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { TermsMaintenanceQuickAddDialog } from "@gr8books/frontend/products/books/ui/financial-maintenance/terms-maintenance/TermsMaintenanceQuickAddDialog";
import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermDropdownOptions";
import { usePaymentTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentTypeLookup";
import { CashAdvanceTypeDueDateBasisOptions } from "@gr8books/frontend/products/books/constants/financial-maintenance/cash-advance-type/CashAdvanceTypeConstants";
import { saveCashAdvanceType, setCashAdvanceTypeStatus, type CashAdvanceType } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-type/CashAdvanceTypeApi";
import { GetTransactionNumberSetupBootstrap } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberSetupApi";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { formatMoneyNumberDisplayValue, formatMoneyNumberInput, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

type TypeDraft = Pick<
  CashAdvanceType,
  "code" | "name" | "description" | "liquidationTermId" | "liquidationTermName" | "limit" | "status" | "dueDateBasis" | "defaultPaymentTypeId" | "defaultPaymentTypeName"
> & { limitText: string };

export function CashAdvanceTypeDrawer({
  mode,
  record,
  onClose,
  onSaved,
}: {
  mode: "add" | "edit" | "view";
  record?: CashAdvanceType;
  onClose: () => void;
  onSaved: (type: CashAdvanceType) => void;
}) {
  const [initialDraft] = useState<TypeDraft>(() => ({
    code: record?.code ?? "",
    name: record?.name ?? "", description: record?.description ?? "",
    liquidationTermId: record?.liquidationTermId ?? null, liquidationTermName: record?.liquidationTermName ?? null,
    limit: record?.limit ?? null, limitText: record?.limit == null ? "" : formatMoneyNumberDisplayValue(record.limit),
    status: record?.status ?? "ACTIVE", dueDateBasis: record?.dueDateBasis ?? null,
    defaultPaymentTypeId: record?.defaultPaymentTypeId ?? null, defaultPaymentTypeName: record?.defaultPaymentTypeName ?? null,
  }));
  const [draft, setDraft] = useState<TypeDraft>(initialDraft);
  const [isTermDialogOpen, setIsTermDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [numberingMode, setNumberingMode] = useState<"Auto" | "Manual">("Auto");
  useEffect(() => {
    if (mode !== "add") return;
    let active = true;
    GetTransactionNumberSetupBootstrap()
      .then(({ setups }) => {
        if (active) setNumberingMode(setups.find((setup) => setup.moduleCode === "CATM")?.inputMode ?? "Auto");
      })
      .catch(() => {});
    return () => { active = false; };
  }, [mode]);
  // Liquidation terms may be hour-based (e.g. 48 Hours), which credit-term pickers hide.
  const termDropdown = useTermDropdownOptions({ includeHours: true });
  const paymentTypesQuery = usePaymentTypeLookup();
  const paymentTypeOptions = paymentTypesQuery.data ?? [];
  const isReadonly = mode === "view";
  const localDraft = useModuleDraft({
    branchId: null,
    enabled: !isReadonly,
    initialValues: initialDraft,
    key: createModuleDraftKey({ mode, moduleId: "financial-maintenance:cash-advance-type", recordId: record?.id }),
    setValues: setDraft,
    values: draft,
  });

  function handleClose() {
    if (!isReadonly) localDraft.saveDraft();
    onClose();
  }

  function handleCancel() {
    if (!isReadonly) localDraft.discardDraft();
    onClose();
  }

  async function save() {
    if (isReadonly || saving) return;
    if (!draft.name.trim()) return toast.error("Enter a Cash Advance Type name.");
    if (mode === "add" && numberingMode === "Manual" && !draft.code.trim()) return toast.error("Enter a Cash Advance Type Code.");
    if (draft.limit !== null && (!Number.isFinite(draft.limit) || draft.limit < 0))
      return toast.error("Enter a valid Cash Advance limit.");
    setSaving(true);
    try {
      const saved = await saveCashAdvanceType({
        ...(mode === "add" && numberingMode === "Manual" ? { code: draft.code.trim() } : {}),
        name: draft.name, description: draft.description, liquidationTermId: draft.liquidationTermId, limit: draft.limit,
        dueDateBasis: draft.dueDateBasis, defaultPaymentTypeId: draft.defaultPaymentTypeId,
      }, record?.id);
      const result = saved.status !== draft.status ? await setCashAdvanceTypeStatus(saved.id, draft.status) : saved;
      localDraft.clearDraft();
      onSaved(result);
      toast.success("Cash Advance Type saved.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save Cash Advance Type.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <ModuleDrawer
        className="books-compact-drawer module-settings-form"
        description="Define company-wide Cash Advance rules."
        eyebrow="Cash Advance Types"
        isOpen
        isReadonly={isReadonly}
        isSaving={saving}
        maxWidthClassName="max-w-3xl"
        onClose={handleClose}
        title={`${mode === "view" ? "View" : mode === "edit" ? "Edit" : "Add"} Cash Advance Type`}
        footer={<div className="grid w-full gap-2 sm:flex sm:justify-end">
          <button type="button" disabled={saving} className={moduleHeaderActionClassNames.secondary} onClick={isReadonly ? onClose : handleCancel}>{isReadonly ? "Close" : "Cancel"}</button>
          {!isReadonly && <button type="button" disabled={saving} onClick={() => void save()} className={`${moduleHeaderActionClassNames.primary} module-settings-save-button`}>
            {saving ? "Saving..." : "Save Cash Advance Type"}
          </button>}
        </div>}
      >
        <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
          <FormField label="Cash Advance Type Code" required={mode === "add" && numberingMode === "Manual"}>
            <input value={draft.code} readOnly={mode !== "add" || numberingMode === "Auto"}
              placeholder={mode === "add" && numberingMode === "Auto" ? "Generated on save" : "Enter Cash Advance Type Code"}
              onChange={(event) => setDraft({ ...draft, code: event.target.value })} />
          </FormField>
          <FormField label="Cash Advance Type Name" required>
            <input value={draft.name} readOnly={isReadonly} placeholder="Enter Cash Advance Type Name" onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </FormField>
          <FormField label="Liquidation Term">
            <AppAdvancedDropdown
              className="w-full min-w-0"
              readOnly={isReadonly}
              addAction={!isReadonly && termDropdown.permissions.canCreate ? { label: "Add Terms", onClick: () => setIsTermDialogOpen(true) } : undefined}
              options={draft.liquidationTermId && !termDropdown.options.some((option) => option.value === draft.liquidationTermId)
                ? [{ value: draft.liquidationTermId, name: draft.liquidationTermName ?? "Selected term" }, ...termDropdown.options]
                : termDropdown.options}
              preserveOptionOrder
              placeholder="Select Liquidation Term"
              searchPlaceholder="Search Liquidation Term"
              value={draft.liquidationTermId ?? ""}
              onChange={(value) => {
                const id = String(value ?? "");
                const term = termDropdown.terms.find((item) => item.id === id);
                setDraft({ ...draft, liquidationTermId: id || null, liquidationTermName: term?.name ?? null });
              }}
            />
          </FormField>
          <FormField label="Cash Advance Limit">
            <input inputMode="decimal" readOnly={isReadonly} value={draft.limitText}
              placeholder="No Cash Limit"
              onBlur={() => setDraft((current) => ({ ...current, limitText: formatMoneyNumberDisplayValue(current.limitText) }))}
              onChange={(event) => {
                const value = formatMoneyNumberInput(event.target.value);
                setDraft({ ...draft, limitText: value, limit: value ? parseMoneyNumberInput(value) : null });
              }} />
          </FormField>
          <FormField label="Due Date Basis">
            <select value={draft.dueDateBasis ?? ""} disabled={isReadonly}
              onChange={(event) => setDraft({ ...draft, dueDateBasis: (event.target.value || null) as TypeDraft["dueDateBasis"] })}>
              {CashAdvanceTypeDueDateBasisOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </FormField>
          <FormField label="Default Payment Method">
            <AppAdvancedDropdown
              className="w-full min-w-0"
              readOnly={isReadonly}
              options={draft.defaultPaymentTypeId && !paymentTypeOptions.some((option) => option.value === draft.defaultPaymentTypeId)
                ? [{ value: draft.defaultPaymentTypeId, name: draft.defaultPaymentTypeName ?? "Selected payment method" }, ...paymentTypeOptions]
                : paymentTypeOptions}
              placeholder="Select Default Payment Method"
              searchPlaceholder="Search Payment Method"
              value={draft.defaultPaymentTypeId ?? ""}
              onChange={(value) => {
                const id = String(value ?? "");
                const paymentType = paymentTypeOptions.find((option) => option.value === id);
                setDraft({ ...draft, defaultPaymentTypeId: id || null, defaultPaymentTypeName: paymentType?.name ?? null });
              }}
            />
          </FormField>
          <FormField label="Description" className="sm:col-span-2">
            <AppLimitedTextarea value={draft.description ?? ""} readOnly={isReadonly}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
          </FormField>
          <FormField label="Status" required>
            <AppSwitch value={draft.status} readOnly={isReadonly}
              trueOption={{ label: "Active", value: "ACTIVE" }} falseOption={{ label: "Inactive", value: "INACTIVE" }}
              onChange={(status) => setDraft({ ...draft, status })} />
          </FormField>
        </div>
      </ModuleDrawer>
      {isTermDialogOpen && termDropdown.permissions.canCreate && (
        <TermsMaintenanceQuickAddDialog isOpen onClose={() => setIsTermDialogOpen(false)} onSaved={(term) => {
          setDraft((current) => ({ ...current, liquidationTermId: term.id, liquidationTermName: term.name }));
          void termDropdown.refetch();
          setIsTermDialogOpen(false);
        }} />
      )}
    </>
  );
}
