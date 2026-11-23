"use client";

import { useEffect, useState } from "react";
import { CashAdvanceTypeFields } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-type/CashAdvanceTypeFields";
import type { CashAdvanceTypeDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/cash-advance-type/CashAdvanceTypeTypes";
import toast from "react-hot-toast";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
  saveCashAdvanceType,
  setCashAdvanceTypeStatus,
  type CashAdvanceType,
} from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-type/CashAdvanceTypeApi";
import { GetTransactionNumberSetupBootstrap } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberSetupApi";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { formatMoneyNumberDisplayValue } from "@gr8books/frontend/shared/utils/money.util";
import { validateCashAdvanceTypeForm } from "@gr8books/frontend/products/books/validations/financial-maintenance/cash-advance-type/CashAdvanceTypeValidation";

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
  const [initialDraft] = useState<CashAdvanceTypeDraft>(() => ({
    advanceDisbursementTypeId: record?.advanceDisbursementTypeId ?? null,
    advanceDisbursementTypeName: record?.advanceDisbursementTypeName ?? null,
    advanceAccountCode: record?.advanceAccountCode ?? null,
    advanceAccountTitle: record?.advanceAccountTitle ?? null,
    code: record?.code ?? "",
    name: record?.name ?? "",
    description: record?.description ?? "",
    liquidationTermId: record?.liquidationTermId ?? null,
    liquidationTermName: record?.liquidationTermName ?? null,
    limit: record?.limit ?? null,
    limitText: record?.limit == null ? "" : formatMoneyNumberDisplayValue(record.limit),
    status: record?.status ?? "ACTIVE",
    dueDateBasis: record?.dueDateBasis ?? null,
    defaultPaymentTypeId: record?.defaultPaymentTypeId ?? null,
    defaultPaymentTypeName: record?.defaultPaymentTypeName ?? null,
    defaultDisbursementMethod: record?.defaultDisbursementMethod ?? null,
  }));
  const [draft, setDraft] = useState<CashAdvanceTypeDraft>(initialDraft);
  const [saving, setSaving] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [numberingMode, setNumberingMode] = useState<"Auto" | "Manual">("Auto");
  useEffect(() => {
    if (mode !== "add") return;
    let active = true;
    GetTransactionNumberSetupBootstrap()
      .then(({ setups }) => {
        if (active) setNumberingMode(setups.find((setup) => setup.moduleCode === "CATM")?.inputMode ?? "Auto");
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [mode]);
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

  const isEdit = mode === "edit";
  const requireCode = mode === "add" && numberingMode === "Manual";

  // Validate first so the confirmation only appears for a saveable draft.
  function requestSave() {
    if (isReadonly || saving) return;
    const validation = validateCashAdvanceTypeForm(draft, { requireCode });
    if (!validation.success) return toast.error(validation.error);
    setIsConfirmOpen(true);
  }

  async function save() {
    if (isReadonly || saving) return;
    const validation = validateCashAdvanceTypeForm(draft, { requireCode });
    if (!validation.success) {
      setIsConfirmOpen(false);
      return toast.error(validation.error);
    }
    const values = validation.data;
    setSaving(true);
    try {
      const saved = await saveCashAdvanceType(
        {
          ...(requireCode ? { code: values.code } : {}),
          name: values.name,
          advanceDisbursementTypeId: values.advanceDisbursementTypeId,
          description: values.description,
          liquidationTermId: values.liquidationTermId,
          limit: values.limitText,
          dueDateBasis: values.dueDateBasis,
          defaultPaymentTypeId: values.defaultPaymentTypeId,
          defaultDisbursementMethod: values.defaultDisbursementMethod,
        },
        record?.id,
      );
      const result = saved.status !== values.status ? await setCashAdvanceTypeStatus(saved.id, values.status) : saved;
      localDraft.clearDraft();
      setIsConfirmOpen(false);
      onSaved(result);
      toast.success(isEdit ? "Cash Advance Type updated." : "Cash Advance Type saved.");
    } catch (cause) {
      setIsConfirmOpen(false);
      toast.error(cause instanceof Error ? cause.message : `Could not ${isEdit ? "update" : "save"} Cash Advance Type.`);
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
        footer={
          <div className="grid w-full gap-2 sm:flex sm:justify-end">
            <button
              type="button"
              disabled={saving}
              className={moduleHeaderActionClassNames.secondary}
              onClick={isReadonly ? onClose : handleCancel}
            >
              {isReadonly ? "Close" : "Cancel"}
            </button>
            {!isReadonly && (
              <button
                type="button"
                disabled={saving}
                onClick={requestSave}
                className={`${moduleHeaderActionClassNames.primary} module-settings-save-button`}
              >
                {saving ? (isEdit ? "Updating..." : "Saving...") : isEdit ? "Update Cash Advance Type" : "Save Cash Advance Type"}
              </button>
            )}
          </div>
        }
      >
        <CashAdvanceTypeFields draft={draft} setDraft={setDraft} mode={mode} numberingMode={numberingMode} />
      </ModuleDrawer>
      <AppDialog
        isOpen={isConfirmOpen}
        title={isEdit ? "Update Cash Advance Type?" : "Save Cash Advance Type?"}
        description={
          isEdit
            ? `Save your changes to ${draft.name.trim() || "this Cash Advance Type"}?`
            : `${draft.name.trim() || "This Cash Advance Type"} will be available for new Cash Advances.`
        }
        confirmLabel={isEdit ? "Update" : "Save"}
        iconTone={isEdit ? "update" : "save"}
        tone="default"
        isPending={saving}
        onCancel={() => {
          if (!saving) setIsConfirmOpen(false);
        }}
        onConfirm={async () => {
          await save();
        }}
      />
    </>
  );
}
