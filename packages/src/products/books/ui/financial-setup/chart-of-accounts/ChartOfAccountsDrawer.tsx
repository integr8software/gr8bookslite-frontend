"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  currentAccountLevelOrDefault,
  getAvailableAccountLevels,
  getInitialFormValues,
  getStandardNormalBalance,
  getStandardStatementSection,
  restoreChildAccountDraft,
} from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsFormHelpers";
import {
  AccountLevelLabels,
  SpecificAccountLevel,
  Sub1AccountLevel,
} from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import { FetchNextChartAccountCode } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsApi";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import type {
  AccountType,
  AccountLevel,
  ChartAccount,
  ChartAccountFormValues,
  ChartOfAccountsDrawerMode,
  ChartOfAccountsDrawerProps,
} from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import {
  getDuplicateAccountTitleError,
  getTitleUsedInChartError,
  getTypedAccountCodeError,
  isAccountInformationIncomplete,
} from "@gr8books/frontend/products/books/validations/financial-setup/chart-of-accounts/ChartOfAccountsValidation";
import { ChartOfAccountsForm } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsForm";
import { Button } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsControls";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { AnimatedPendingLabel, AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useChartAccountCodeSettings } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartAccountCodeSettings";
import { isCodeEditable } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsCodeFormat";

export function ChartOfAccountsDrawer({
  account,
  accounts,
  isOpen,
  isSaving,
  mode = account ? "edit" : "add",
  parentAccount = null,
  postingAccountType,
  prefill,
  requireUniqueTitle = false,
  saveResetToken = 0,
  onClose,
  onSave,
}: ChartOfAccountsDrawerProps) {
  return (
    <DrawerPanel
      key={`${mode}-${account?.id ?? parentAccount?.id ?? "new-account"}`}
      account={account}
      accounts={accounts}
      isOpen={isOpen}
      isSaving={isSaving}
      mode={mode}
      parentAccount={parentAccount}
      postingAccountType={postingAccountType}
      prefill={prefill}
      requireUniqueTitle={requireUniqueTitle}
      saveResetToken={saveResetToken}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function DrawerPanel({
  account,
  accounts,
  isOpen,
  isSaving = false,
  mode = account ? "edit" : "add",
  parentAccount = null,
  postingAccountType,
  prefill,
  requireUniqueTitle = false,
  saveResetToken = 0,
  onClose,
  onSave,
}: ChartOfAccountsDrawerProps) {
  const initialValues = useMemo(() => {
    const values = getInitialFormValues(account, parentAccount);
    const typed = postingAccountType && !account && !parentAccount
      ? { ...values, accountType: postingAccountType, normalBalance: getStandardNormalBalance(postingAccountType), statementSection: getStandardStatementSection(postingAccountType), accountLevel: SpecificAccountLevel, isPostingAccount: true }
      : values;
    if (account || !prefill) return typed;
    const prefillType = prefill.accountType || undefined;
    return {
      ...typed,
      ...(prefillType ? { normalBalance: getStandardNormalBalance(prefillType), statementSection: getStandardStatementSection(prefillType) } : {}),
      ...prefill,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account, parentAccount, postingAccountType]);
  const [values, setValues] = useState<ChartAccountFormValues>(initialValues);
  const [submitted, setSubmitted] = useState(false);
  const [isAccountCodeLoading, setIsAccountCodeLoading] = useState(false);
  const [accountCodeFetchError, setAccountCodeError] = useState("");
  const suggestedCustomCode = useRef("");
  const codeSettings = useChartAccountCodeSettings();
  const codeMode = codeSettings?.codeMode;
  const isCodeTyped = codeSettings ? isCodeEditable(codeSettings) : false;
  const segmentDigits = codeSettings?.segmentDigits;
  const accountCodeError =
    mode === "view" ? "" : accountCodeFetchError || (isCodeTyped && codeSettings ? getTypedAccountCodeError(values.accountNumber, codeSettings, values.accountLevel as AccountLevel) : undefined) || "";
  const subGroupOptions =
    values.accountLevel === Sub1AccountLevel && codeSettings
      ? codeSettings.subGroups.filter((group) => group.accountType === values.accountType).map((group) => group.name)
      : [];
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isSaveConfirmPending, setIsSaveConfirmPending] = useState(false);
  const handledSaveResetToken = useRef(saveResetToken);
  const hasSeenSavingFromDialog = useRef(false);
  const availableAccountLevels = useMemo(
    () => getAvailableAccountLevels(accounts, values.parentId, segmentDigits),
    [accounts, values.parentId, segmentDigits],
  );
  const savePendingLabel = getModuleSavePendingLabel(mode);
  const accountTitleError =
    getDuplicateAccountTitleError(accounts, values, account) ?? (requireUniqueTitle && !account ? getTitleUsedInChartError(accounts, values, account) : undefined);

  const draft = useModuleDraft({
    enabled: isOpen && mode !== "view",
    initialValues,
    key: createModuleDraftKey({
      mode,
      moduleId: "financial-setup:chart-of-accounts",
      recordId: account?.id ?? (parentAccount ? `child-of-${parentAccount.id}` : undefined),
    }),
    restoreValues: parentAccount && !account ? restoreChildAccountDraft : undefined,
    setValues,
    values,
  });

  useEffect(() => {
    const suggestsCustomCode = codeMode === "CUSTOM" && !account && Boolean(codeSettings?.codePatterns[values.accountLevel as AccountLevel]?.length);
    if (!isOpen || (codeMode !== "STRUCTURED" && !suggestsCustomCode)) {
      return;
    }

    if (!values.parentId || !values.accountLevel) {
      return;
    }

    if (!availableAccountLevels.includes(values.accountLevel)) {
      return;
    }

    const shouldRefreshCode = !account || account.parentId !== values.parentId || account.accountLevel !== values.accountLevel;

    if (!shouldRefreshCode) {
      return;
    }

    let isCurrent = true;
    queueMicrotask(() => {
      if (isCurrent) {
        setIsAccountCodeLoading(true);
        setAccountCodeError("");
      }
    });

    FetchNextChartAccountCode({
      accountLevel: values.accountLevel,
      parentAccountId: values.parentId,
      accountType: values.accountType || undefined,
      subGroupName: values.subGroupName,
    })
      .then((accountCode) => {
        if (!isCurrent) {
          return;
        }

        setValues((current) =>
          suggestsCustomCode && current.accountNumber && current.accountNumber !== suggestedCustomCode.current
            ? current
            : { ...current, accountNumber: accountCode },
        );
        if (suggestsCustomCode) suggestedCustomCode.current = accountCode;
      })
      .catch((error: unknown) => {
        if (!isCurrent) {
          return;
        }

        if (!suggestsCustomCode) {
          setValues((current) => ({
            ...current,
            accountNumber: "",
          }));
        }
        setAccountCodeError(getApiErrorMessage(error, "Could not generate the next account code."));
      })
      .finally(() => {
        if (isCurrent) {
          setIsAccountCodeLoading(false);
        }
      });

    return () => {
      isCurrent = false;
      setIsAccountCodeLoading(false);
    };
  }, [account, availableAccountLevels, codeMode, codeSettings, isOpen, values.accountLevel, values.accountType, values.parentId, values.subGroupName]);

  useEffect(() => {
    if (!isOpen) {
      hasSeenSavingFromDialog.current = false;
      queueMicrotask(() => {
        setIsSaveDialogOpen(false);
        setIsSaveConfirmPending(false);
      });
      return;
    }

    if (!isSaveDialogOpen) {
      hasSeenSavingFromDialog.current = false;
      queueMicrotask(() => setIsSaveConfirmPending(false));
      return;
    }

    if (isSaving) {
      hasSeenSavingFromDialog.current = true;
      queueMicrotask(() => setIsSaveConfirmPending(true));
      return;
    }

    if (hasSeenSavingFromDialog.current) {
      hasSeenSavingFromDialog.current = false;
      queueMicrotask(() => {
        setIsSaveDialogOpen(false);
        setIsSaveConfirmPending(false);
      });
    }
  }, [isOpen, isSaveDialogOpen, isSaving]);

  useEffect(() => {
    if (mode !== "add" || saveResetToken === 0 || saveResetToken === handledSaveResetToken.current) {
      return;
    }

    handledSaveResetToken.current = saveResetToken;
    draft.clearDraft();
    setValues(getInitialFormValues(null, parentAccount));
    setSubmitted(false);
    setIsAccountCodeLoading(false);
    setAccountCodeError("");
  }, [draft, mode, parentAccount, saveResetToken]);

  function updateField<Key extends keyof ChartAccountFormValues>(key: Key, value: ChartAccountFormValues[Key]) {
    setValues((current) => ({
      ...current,
      [key]: value,
      ...(key === "accountType"
        ? {
            normalBalance: getStandardNormalBalance(value as AccountType | ""),
            statementSection: getStandardStatementSection(value as AccountType | ""),
            parentId: null,
            accountNumber: "",
            isPostingAccount: current.accountLevel === SpecificAccountLevel,
          }
        : {}),
      ...(key === "accountLevel" || key === "accountType" ? { accountNumber: "", subGroupName: undefined } : {}),
      ...(key === "accountLevel"
        ? {
            isPostingAccount: value === SpecificAccountLevel,
          }
        : {}),
    }));
  }

  const isInvalidPostingParent = Boolean(postingAccountType && !account && values.parentId && !availableAccountLevels.includes(SpecificAccountLevel));

  function updateParentAccount(parentId: string | null) {
    if (account) {
      setIsAccountCodeLoading(false);
      setAccountCodeError("");
      setValues((current) => ({ ...current, parentId, accountNumber: parentId === account.parentId ? account.accountNumber : "" }));
      return;
    }

    const nextLevels = getAvailableAccountLevels(accounts, parentId, segmentDigits);
    if (postingAccountType && !account && parentId && !nextLevels.includes(SpecificAccountLevel)) {
      setIsAccountCodeLoading(false);
      setAccountCodeError("");
      setValues((current) => ({ ...current, parentId, accountNumber: "" }));
      return;
    }
    const nextAccountLevel = currentAccountLevelOrDefault(values.accountLevel, nextLevels, !account);

    setIsAccountCodeLoading(false);
    setAccountCodeError("");
    setValues((current) => ({
      ...current,
      accountLevel: nextAccountLevel,
      accountNumber: "",
      isPostingAccount: nextAccountLevel === SpecificAccountLevel,
      normalBalance: getStandardNormalBalance(current.accountType),
      statementSection: getStandardStatementSection(current.accountType),
      parentId,
      showInReports: true,
    }));
  }

  function resetDrawerForm() {
    setValues(getInitialFormValues(account, parentAccount));
    setSubmitted(false);
    setIsAccountCodeLoading(false);
    setAccountCodeError("");
  }

  function handleClose() {
    draft.saveDraft();
    onClose();
  }

  function handleCancel() {
    draft.clearDraft();
    resetDrawerForm();
    onClose();
  }

  function validateBeforeSubmit() {
    setSubmitted(true);
    if (mode === "view") {
      return false;
    }

    if (
      isInvalidPostingParent ||
      isAccountCodeLoading ||
      isAccountInformationIncomplete({
        account,
        accounts,
        accountCodeError,
        accountTitleError,
        availableAccountLevels,
        isAccountCodeLoading,
        isReadOnly: false,
        submitted,
        values,
        onFieldChange: updateField,
        onParentChange: updateParentAccount,
      })
    ) {
      return false;
    }

    return true;
  }

  function handleSubmit() {
    if (!validateBeforeSubmit()) {
      return;
    }

    draft.clearDraft();
    setIsSaveConfirmPending(true);
    onSave(values);
  }

  return (
    <>
      <ModuleDrawer className={`books-compact-drawer${mode === "view" ? " books-compact-drawer-view" : ""}`}
        isOpen={isOpen}
        eyebrow={getDrawerEyebrow(account, parentAccount)}
        title={getDrawerTitle(mode, account, parentAccount)}
        description={getDrawerDescription(parentAccount)}
        contentClassName="overflow-hidden"
        onClose={handleClose}
        spotlightId="module-drawer"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" onClick={handleCancel}>
              Cancel
            </Button>
            {mode === "view" ? null : (
              <div data-spotlight-id="module-drawer-save">
                <Button
                  disabled={isSaving || isAccountCodeLoading}
                  onClick={() => {
                    if (validateBeforeSubmit()) {
                      setIsSaveDialogOpen(true);
                    }
                  }}
                >
                  {isSaving ? (
                    <AnimatedPendingLabel label={savePendingLabel} />
                  ) : isAccountCodeLoading ? (
                    "Generating Code"
                  ) : (
                    "Save"
                  )}
                </Button>
              </div>
            )}
          </div>
        }
      >
        <div className="h-full min-h-0" data-spotlight-id="module-drawer-fields">
          <ChartOfAccountsForm
            account={account}
            accounts={accounts}
            submitted={submitted}
            availableAccountLevels={isInvalidPostingParent ? [SpecificAccountLevel] : availableAccountLevels}
            isAccountCodeLoading={isAccountCodeLoading}
            isAccountCodeTyped={isCodeTyped}
            subGroupOptions={subGroupOptions}
            accountCodeError={accountCodeError}
            accountTitleError={accountTitleError}
            isReadOnly={mode === "view"}
            parentAccountError={
              isInvalidPostingParent
                ? "Select a parent that can hold a posting (Specific) account."
                : submitted && !values.parentId ? "Required" : undefined
            }
            values={values}
            onFieldChange={updateField}
            onParentChange={updateParentAccount}
          />
        </div>
      </ModuleDrawer>
      <AppDialog
        confirmLabel="Confirm"
        description={
          account
            ? "This will update the selected chart account with your latest changes."
            : "This will create a new chart account using the details you entered."
        }
        iconTone="question"
        isOpen={isSaveDialogOpen}
        isPending={isSaving || isSaveConfirmPending}
        pendingLabel={savePendingLabel}
        title={account ? "Save chart account changes?" : "Create chart account?"}
        tone="success"
        onCancel={() => {
          if (!isSaving && !isSaveConfirmPending) {
            setIsSaveDialogOpen(false);
          }
        }}
        onConfirm={handleSubmit}
      />
    </>
  );
}

function getDrawerEyebrow(account: ChartAccount | null, parentAccount: ChartAccount | null) {
  if (account) {
    return "Edit ledger account";
  }

  if (parentAccount) {
    return `Add under ${parentAccount.accountTitle}`;
  }

  return "Create ledger account";
}

function getDrawerTitle(mode: ChartOfAccountsDrawerMode, account: ChartAccount | null, parentAccount: ChartAccount | null) {
  if (mode === "view") {
    return "View Account";
  }

  if (account) {
    return account.accountTitle;
  }

  if (parentAccount) {
    return `Add ${AccountLevelLabels[getDefaultChildAccountLevel(parentAccount)]}`;
  }

  return `Add ${AccountLevelLabels[SpecificAccountLevel]}`;
}

function getDefaultChildAccountLevel(parentAccount: ChartAccount): AccountLevel {
  switch (parentAccount.accountLevel) {
    case "MAJOR":
      return Sub1AccountLevel;
    case Sub1AccountLevel:
    case "SUB2":
    case "SUB3":
    case SpecificAccountLevel:
      return SpecificAccountLevel;
  }

  return SpecificAccountLevel;
}

function getDrawerDescription(parentAccount: ChartAccount | null) {
  if (parentAccount) {
    return "Parent, type, statement section, nature, and account code are prefilled. Provide the account title to create the child account.";
  }

  return "Configure reporting and hierarchy.";
}
