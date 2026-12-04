"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { createFundDraft, isFundFundingLocked, restoreFundDraft } from "@gr8books/frontend/products/books/data/financial-maintenance/fund-maintenance/FundMaintenanceData";
import { saveFund, type Fund } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import type { FundDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";
import { FundMaintenanceFields } from "@gr8books/frontend/products/books/ui/financial-maintenance/fund-maintenance/FundMaintenanceFields";
import { FundLifecyclePanel } from "@gr8books/frontend/products/books/ui/financial-maintenance/fund-maintenance/FundLifecyclePanel";
import { validateFundForm } from "@gr8books/frontend/products/books/validations/financial-maintenance/fund-maintenance/FundMaintenanceValidation";
import { useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function FundMaintenanceDrawer({
  mode,
  record,
  branchUnitId,
  canUpdate = false,
  defaultClassification,
  onClose,
  onSaved,
}: {
  mode: "add" | "edit" | "view";
  record?: Fund;
  branchUnitId: number | null;
  canUpdate?: boolean;
  /** Fund Type preset for a new fund (the screen it is added from). */
  defaultClassification?: FundDraft["classification"];
  onClose: () => void;
  onSaved: (fund: Fund) => void;
}) {
  const { baseCurrencyCode } = useTransactionCurrency();
  const [initialDraft] = useState<FundDraft>(() => createFundDraft(record, baseCurrencyCode, defaultClassification));
  const [draft, setDraft] = useState<FundDraft>(initialDraft);
  const [saving, setSaving] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const isReadonly = mode === "view";
  const isEdit = mode === "edit";
  const isFundingLocked = isFundFundingLocked(record);
  const localDraft = useModuleDraft({
    branchId: null,
    enabled: !isReadonly,
    initialValues: initialDraft,
    restoreValues: restoreFundDraft,
    // A preset Fund Type keeps its own draft, so a draft from another screen does not restore another type.
    key: createModuleDraftKey({
      mode,
      moduleId: `financial-maintenance:fund-maintenance${defaultClassification ? `:${defaultClassification}` : ""}`,
      recordId: record?.id,
    }),
    setValues: setDraft,
    values: draft,
  });

  function requestSave() {
    if (isReadonly || saving) return;
    const validation = validateFundForm(draft);
    if (!validation.success) return toast.error(validation.error);
    setIsConfirmOpen(true);
  }

  async function save() {
    const validation = validateFundForm(draft);
    if (!validation.success) {
      setIsConfirmOpen(false);
      return toast.error(validation.error);
    }
    const values = validation.data;
    setSaving(true);
    try {
      const saved = await saveFund(
        {
          classification: values.classification,
          fundName: values.fundName,
          fundAccountId: values.fundAccountId,
          cashOverAccountId: values.cashOverAccountId || null,
          cashShortAccountId: values.cashShortAccountId || null,
          // Optional and editable after funding; an empty string clears it.
          projectId: values.projectId,
          remarks: values.remarks,
          // Locked fields are left out once funded; the backend rejects any change to them.
          ...(isFundingLocked
            ? {}
            : {
                // The backend also rejects a change while an opening or establishment payment is live.
                accountingMethod: values.accountingMethod,
                custodianPartyId: values.custodianPartyId,
                responsibilityCenterId: values.responsibilityCenterId,
                currencyCode: values.currencyCode,
                ...(!record && branchUnitId ? { branchUnitId } : {}),
              }),
        } as Parameters<typeof saveFund>[0],
        record?.id,
      );
      localDraft.clearDraft();
      setIsConfirmOpen(false);
      onSaved(saved);
      toast.success(isEdit ? "Fund updated." : `Fund ${saved.fundCode} saved. It stays Pending until its establishment is paid.`);
    } catch (cause) {
      setIsConfirmOpen(false);
      toast.error(getApiErrorMessage(cause, `Could not ${isEdit ? "update" : "save"} the fund.`));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <ModuleDrawer
        className="books-compact-drawer module-settings-form"
        description="One accountable fund with its employee custodian."
        eyebrow="Fund Maintenance"
        isOpen
        isReadonly={isReadonly}
        isSaving={saving}
        maxWidthClassName="max-w-3xl"
        onClose={() => {
          if (!isReadonly) localDraft.saveDraft();
          onClose();
        }}
        title={`${isReadonly ? "View" : isEdit ? "Edit" : "Add"} Fund`}
        footer={
          <div className="grid w-full gap-2 sm:flex sm:justify-end">
            <button
              type="button"
              disabled={saving}
              className={moduleHeaderActionClassNames.secondary}
              onClick={() => {
                if (!isReadonly) localDraft.discardDraft();
                onClose();
              }}
            >
              {isReadonly ? "Close" : "Cancel"}
            </button>
            {!isReadonly && (
              <button type="button" disabled={saving} onClick={requestSave} className={`${moduleHeaderActionClassNames.primary} module-settings-save-button`}>
                {saving ? (isEdit ? "Updating..." : "Saving...") : isEdit ? "Update Fund" : "Save Fund"}
              </button>
            )}
          </div>
        }
      >
        <FundMaintenanceFields draft={draft} setDraft={setDraft} mode={mode} fundCode={record?.fundCode} isFundingLocked={isFundingLocked} />
        {isReadonly && record && <FundLifecyclePanel fund={record} canUpdate={canUpdate} onChanged={onSaved} />}
      </ModuleDrawer>
      <AppDialog
        isOpen={isConfirmOpen}
        title={isEdit ? "Update Fund?" : "Save Fund?"}
        description={
          isEdit
            ? `Save your changes to ${draft.fundName.trim() || "this fund"}?`
            : `${draft.fundName.trim() || "This fund"} will be created as Pending.`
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
