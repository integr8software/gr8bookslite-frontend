"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { createFundDraft, isFundFundingLocked, restoreFundDraft } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundsData";
import { saveFund, type Fund } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import type { FundDraft } from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsTypes";
import { FundGiveFundsDialog } from "@gr8books/frontend/products/books/ui/financial-setup/funds/FundGiveFundsDialog";
import { FundsFields } from "@gr8books/frontend/products/books/ui/financial-setup/funds/FundsFields";
import { validateFundForm } from "@gr8books/frontend/products/books/validations/financial-setup/funds/FundsValidation";
import { useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export function FundsDrawer({
  mode,
  record,
  branchUnitId,
  canUpdate = false,
  canCreateCv = false,
  canCreateDv = false,
  defaultClassification,
  onClose,
  onSaved,
}: {
  mode: "add" | "edit" | "view";
  record?: Fund;
  branchUnitId: number | null;
  canUpdate?: boolean;
  canCreateCv?: boolean;
  canCreateDv?: boolean;
  defaultClassification?: FundDraft["classification"];
  onClose: () => void;
  onSaved: (fund: Fund) => void;
}) {
  const { baseCurrencyCode } = useTransactionCurrency();
  const [initialDraft] = useState<FundDraft>(() => createFundDraft(record, baseCurrencyCode, defaultClassification));
  const [draft, setDraft] = useState<FundDraft>(initialDraft);
  const [saving, setSaving] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [fundToGive, setFundToGive] = useState<Fund | null>(null);
  const isReadonly = mode === "view";
  const isEdit = mode === "edit";
  const isFundingLocked = isFundFundingLocked(record);
  const localDraft = useModuleDraft({
    branchId: null,
    enabled: !isReadonly,
    initialValues: initialDraft,
    restoreValues: restoreFundDraft,
    key: createModuleDraftKey({
      mode,
      moduleId: `financial-setup:funds${defaultClassification ? `:${defaultClassification}` : ""}`,
      recordId: record?.id,
    }),
    setValues: setDraft,
    values: draft,
  });

  const validationOptions = { savedCenterId: record?.responsibilityCenter.id, isFundingLocked };

  function requestSave() {
    if (isReadonly || saving) return;
    const validation = validateFundForm(draft, validationOptions);
    if (!validation.success) return toast.error(validation.error);
    setIsConfirmOpen(true);
  }

  async function save() {
    const validation = validateFundForm(draft, validationOptions);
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
          projectId: values.projectId,
          remarks: values.remarks,
          ...(record?.pendingLimitRequest ? {} : { authorizedLimitAmount: parseMoneyNumberInput(values.authorizedLimitAmount) }),
          ...(isFundingLocked
            ? values.responsibilityCenterId !== record?.responsibilityCenter.id
              ? { responsibilityCenterId: values.responsibilityCenterId, responsibilityCenterReason: values.responsibilityCenterReason }
              : {}
            : {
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
      const isLimitApprovedNow = saved.authorizedLimitAmount != null && !saved.pendingLimitRequest && saved.authorizedLimitAmount !== record?.authorizedLimitAmount;
      const canGiveFunds = (saved.status === "PENDING" || saved.status === "ACTIVE") && (canCreateCv || canCreateDv);
      if (isLimitApprovedNow && canGiveFunds) setFundToGive(saved);
      else onSaved(saved);
      toast.success(isEdit ? "Fund updated." : `Fund ${saved.fundCode} saved. It stays Pending until its establishment is paid.`);
      if (saved.pendingLimitRequest && saved.pendingLimitRequest.id !== record?.pendingLimitRequest?.id) {
        toast.success(`Authorized Fund Amount ${saved.pendingLimitRequest.transactionNo} was submitted for approval.`);
      }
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
        eyebrow="Funds"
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
                {saving ? (isEdit ? "Updating..." : "Saving...") : "Save"}
              </button>
            )}
          </div>
        }
      >
        <FundsFields
          draft={draft}
          setDraft={setDraft}
          mode={mode}
          fundCode={record?.fundCode}
          isFundingLocked={isFundingLocked}
          savedCenterId={record?.responsibilityCenter.id}
          pendingLimitRequest={record?.pendingLimitRequest ?? null}
          currencyCode={record?.currencyCode ?? draft.currencyCode}
          onLimitRecalled={record && canUpdate ? () => onSaved(record) : undefined}
          fundId={record?.id}
        />
      </ModuleDrawer>
      {fundToGive && (
        <FundGiveFundsDialog
          fund={fundToGive}
          canCreateCv={canCreateCv}
          canCreateDv={canCreateDv}
          title="Give funds now?"
          description={`The Authorized Fund Amount of ${fundToGive.fundCode} is approved. Create the voucher that gives the custodian the cash now, or do it later from Funds.`}
          cancelLabel="Later"
          onCancel={() => onSaved(fundToGive)}
        />
      )}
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
