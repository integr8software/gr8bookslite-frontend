"use client";

import toast from "react-hot-toast";
import { Lock } from "lucide-react";
import { useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import {
  FundAccountingMethodDescriptions,
  FundAccountingMethodLabels,
  FundAccountingMethodLockedHint,
  FundAccountingMethodOptions,
  FundClassificationLabels,
  FundClassificationOptions,
  FundCurrencyLockedHint,
  FundCustodianLockedHint,
  FundTypeLockedHint,
} from "@gr8books/frontend/products/books/constants/financial-setup/funds/FundsConstants";
import { applyFundCustodian } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundsData";
import { isFundCenterReasonRequired } from "@gr8books/frontend/products/books/validations/financial-setup/funds/FundsValidation";
import { recallFundLimitRequest, type Fund } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { useChartAccountQuickAdd } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartAccountQuickAdd";
import { useFundAccountTitle } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundAccountTitle";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import { useProjectMaintenanceLookup, useProjectMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenter";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenterLookup";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { useEmployeeLookup } from "@gr8books/frontend/products/books/hooks/parties/usePartyLookup";
import type { FundAccountingMethod, FundClassification, FundDraft } from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsTypes";
import { ChartOfAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectMaintenanceDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterDrawer";
import { PartiesDrawer } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesDrawer";
import { useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { FormField, ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

function LockedField({ isLocked, reason, children }: { isLocked: boolean; reason: string; children: ReactNode }) {
  if (!isLocked) return <>{children}</>;
  return (
    <div className="relative [&_input]:!pr-10">
      {children}
      <span className="absolute inset-y-0 right-3 flex items-center">
        <ModuleTooltip title="Locked" description={reason} align="end">
          <Lock aria-label={`Locked: ${reason}`} className="h-4 w-4 text-darknavy/50" />
        </ModuleTooltip>
      </span>
    </div>
  );
}

function withSavedOption(options: { value: string; name: string; label?: string }[], value: string, name: string, label?: string) {
  return value && !options.some((option) => option.value === value) ? [{ value, name: name || "Selected", label }, ...options] : options;
}

export function FundsFields({
  draft,
  setDraft,
  mode,
  fundCode,
  isFundingLocked,
  savedCenterId,
  fundId,
  pendingLimitRequest = null,
  currencyCode,
  onLimitRecalled,
}: {
  draft: FundDraft;
  setDraft: Dispatch<SetStateAction<FundDraft>>;
  mode: "add" | "edit" | "view";
  fundCode?: string;
  isFundingLocked: boolean;
  savedCenterId?: string;
  fundId?: string;
  pendingLimitRequest?: Fund["pendingLimitRequest"];
  currencyCode: string;
  onLimitRecalled?: () => void;
}) {
  const isReadonly = mode === "view";
  const isLocked = isReadonly || isFundingLocked;
  const showFundingLock = isFundingLocked && !isReadonly;
  const employees = useEmployeeLookup({ detail: "complete" }, { enabled: !isLocked });
  const centers = useResponsibilityCenterLookup({ status: "ACTIVE" }, { enabled: !isReadonly });
  const fundAccount = useFundAccountTitle({ draft, setDraft, isReadonly, isNew: mode === "add" });
  const projects = useProjectMaintenanceLookup();
  const postingAccounts = usePostingAccountLookup({}, { enabled: !isReadonly });
  const cashOverOptions = withSavedOption(
    (postingAccounts.data ?? []).map((account) => ({ value: account.accountId, name: account.accountTitle, label: account.accountCode })),
    draft.cashOverAccountId ?? "",
    draft.cashOverAccountTitle ?? "",
    draft.cashOverAccountCode,
  );
  const cashOverQuickAdd = useChartAccountQuickAdd({
    isReadonly,
    onSaved: async (accountId) => {
      const refreshed = await postingAccounts.refetch();
      const account = refreshed.data?.find((item) => item.accountId === accountId);
      if (!account) {
        toast.error("Account saved, but only active posting accounts can be used as the Cash Over Account.");
        return false;
      }
      setDraft((current) => ({ ...current, cashOverAccountId: account.accountId, cashOverAccountCode: account.accountCode, cashOverAccountTitle: account.accountTitle }));
      return true;
    },
  });
  const cashShortOptions = withSavedOption(
    (postingAccounts.data ?? []).map((account) => ({ value: account.accountId, name: account.accountTitle, label: account.accountCode })),
    draft.cashShortAccountId ?? "",
    draft.cashShortAccountTitle ?? "",
    draft.cashShortAccountCode,
  );
  const cashShortQuickAdd = useChartAccountQuickAdd({
    isReadonly,
    onSaved: async (accountId) => {
      const refreshed = await postingAccounts.refetch();
      const account = refreshed.data?.find((item) => item.accountId === accountId);
      if (!account) {
        toast.error("Account saved, but only active posting accounts can be used as the Cash Short Account.");
        return false;
      }
      setDraft((current) => ({ ...current, cashShortAccountId: account.accountId, cashShortAccountCode: account.accountCode, cashShortAccountTitle: account.accountTitle }));
      return true;
    },
  });
  const currency = useTransactionCurrency();
  const partyStore = usePartiesStore();
  const canAddCenter = useResponsibilityCenterStore((state) => state.permissions.canCreate);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isCenterDrawerOpen, setIsCenterDrawerOpen] = useState(false);
  const canAddProject = useProjectMaintenanceStore((state) => state.permissions.canCreate);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isRecallingLimit, setIsRecallingLimit] = useState(false);

  async function recallLimit() {
    if (!fundId || !onLimitRecalled || isRecallingLimit) return;
    setIsRecallingLimit(true);
    try {
      toast.success((await recallFundLimitRequest(fundId)).message);
      onLimitRecalled();
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, "Could not recall the Authorized Fund Amount request."));
    } finally {
      setIsRecallingLimit(false);
    }
  }

  const limitHelper = pendingLimitRequest ? (
    <span className="mt-1 block text-xs font-medium text-darknavy/55">
      Awaiting approval: {formatCurrency(pendingLimitRequest.requestedAmount, currencyCode)} ({pendingLimitRequest.transactionNo}).{" "}
      {onLimitRecalled && (
        <button type="button" className="text-coralpink underline disabled:opacity-60" disabled={isRecallingLimit} onClick={() => void recallLimit()}>
          {isRecallingLimit ? "Recalling..." : "Recall"}
        </button>
      )}
    </span>
  ) : undefined;

  const employeeOptions = (employees.data ?? [])
    .filter((option) => option.status?.toUpperCase() === "ACTIVE")
    .map((option) => ({ value: option.partyId, name: option.partyName, label: option.partyCode }));
  const centerOptions = (centers.data ?? []).map((option) => ({ value: option.centerId, name: option.name, label: option.code }));
  const projectOptions = (projects.data ?? []).map((option) => ({ value: option.projectId, name: option.projectName, label: option.projectCode }));

  return (
    <>
    <div className="grid gap-x-6 gap-y-5 px-6 py-5 sm:grid-cols-2">

      <FormField label="Fund Type" required>
        {mode === "add" ? (
          <select
            value={draft.classification}
            onChange={(event) => setDraft({ ...draft, classification: event.target.value as FundClassification })}
          >
            {FundClassificationOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.name}
              </option>
            ))}
          </select>
        ) : (
          <LockedField isLocked={!isReadonly} reason={FundTypeLockedHint}>
            <input className={ModuleInputDefaultClassName} value={FundClassificationLabels[draft.classification]} readOnly />
          </LockedField>
        )}
      </FormField>
      <FormField label="Fund Code">
        <input value={fundCode ?? ""} placeholder="Auto-generated on save" readOnly />
      </FormField>
      <FormField label="Fund Name" required className="sm:col-span-2">
        <input
          value={draft.fundName}
          readOnly={isReadonly}
          maxLength={150}
          placeholder="Enter Fund Name"
          onChange={(event) => setDraft({ ...draft, fundName: event.target.value })}
        />
      </FormField>
      <FormField label="Custodian Name" required>
        <LockedField isLocked={showFundingLock} reason={FundCustodianLockedHint}>
        <AppAdvancedDropdown
          readOnly={isLocked}
          value={draft.custodianPartyId}
          options={withSavedOption(employeeOptions, draft.custodianPartyId, draft.custodianName)}
          placeholder="Select Custodian"
          searchPlaceholder="Search employee name or code"
          emptyMessage={employees.isError ? "Unable to load employees." : "No active employees found."}
          addAction={!isLocked && partyStore.permissions.canCreate ? { label: "Add Custodian Name", onClick: () => setIsPartyDrawerOpen(true) } : undefined}
          onChange={(value) => {
            const id = String(value || "");
            const employee = employees.data?.find((option) => option.partyId === id);
            setDraft((current) =>
              applyFundCustodian(
                current,
                id
                  ? {
                      partyId: id,
                      name: employee?.partyName ?? "",
                      defaultResponsibilityCenterId: employee?.defaultResponsibilityCenterId,
                      defaultResponsibilityCenterName: employee?.defaultResponsibilityCenterName,
                    }
                  : null,
              ),
            );
          }}
        />
        </LockedField>
      </FormField>
      <FormField label="Responsibility Center" required>
        <AppAdvancedDropdown
          readOnly={isReadonly}
          value={draft.responsibilityCenterId}
          options={withSavedOption(centerOptions, draft.responsibilityCenterId, draft.responsibilityCenterName)}
          placeholder="Select Responsibility Center"
          searchPlaceholder="Search Responsibility Center"
          addAction={!isReadonly && canAddCenter ? { label: "Add Responsibility Center", onClick: () => setIsCenterDrawerOpen(true) } : undefined}
          onChange={(value) => {
            const id = String(value || "");
            const center = centers.data?.find((option) => option.centerId === id);
            setDraft((current) => ({
              ...current,
              responsibilityCenterId: id,
              responsibilityCenterName: center?.name ?? "",
                responsibilityCenterOverridden: true,
            }));
          }}
        />
      </FormField>
      {!isReadonly && isFundCenterReasonRequired(draft, savedCenterId, isFundingLocked) && (
        <FormField label="Reason for Changing the Responsibility Center" required className="sm:col-span-2">
          <AppLimitedTextarea
            value={draft.responsibilityCenterReason ?? ""}
            maxLength={500}
            placeholder="Kept in the fund's Activity Log. New documents use the new Responsibility Center; existing documents keep theirs."
            onChange={(event) => setDraft((current) => ({ ...current, responsibilityCenterReason: event.target.value }))}
          />
        </FormField>
      )}
      <FormField
        label="Accounting Method"
        required
        labelHelp={FundAccountingMethodOptions.map((option) => (
          <span key={option.value} className="mb-2 block last:mb-0">
            <strong>{option.name}:</strong> {FundAccountingMethodDescriptions[option.value]}
          </span>
        ))}
      >
        {isLocked ? (
          <LockedField isLocked={showFundingLock} reason={FundAccountingMethodLockedHint}>
            <input className={ModuleInputDefaultClassName} value={FundAccountingMethodLabels[draft.accountingMethod]} readOnly />
          </LockedField>
        ) : (
          <select
            value={draft.accountingMethod}
            onChange={(event) => setDraft({ ...draft, accountingMethod: event.target.value as FundAccountingMethod })}
          >
            {FundAccountingMethodOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.name}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <FormField label="Fund Account Title" required>
        <AppAdvancedDropdown
          readOnly={isReadonly}
          value={draft.fundAccountId}
          options={fundAccount.options}
          placeholder="Select Fund Account Title"
          searchPlaceholder="Search account title or code"
          emptyMessage={fundAccount.isError ? "Unable to load accounts." : "No active posting accounts found."}
          addAction={fundAccount.canAdd ? { label: "Add Account Title", onClick: fundAccount.openDialog } : undefined}
          onChange={fundAccount.selectAccount}
        />
      </FormField>
      <FormField
        label="Authorized Fund Amount"
        className="sm:col-span-2"
        required
        labelHelp="The most cash this fund may hold. Saving a new amount submits it for approval under the Funds rules; it is approved at once when you are an approver or no rule applies."
      >
        <MoneyNumberField
          className={ModuleInputDefaultClassName}
          value={draft.authorizedLimitAmount}
          readOnly={isReadonly || Boolean(pendingLimitRequest)}
          onValueChange={(authorizedLimitAmount) => setDraft((current) => ({ ...current, authorizedLimitAmount }))}
        />
        {limitHelper}
      </FormField>
      <FormField label="Cash Over Account Title">
        <AppAdvancedDropdown
          readOnly={isReadonly}
          value={draft.cashOverAccountId ?? ""}
          options={cashOverOptions}
          placeholder="Select Cash Over Account Title"
          searchPlaceholder="Search account title or code"
          emptyMessage={postingAccounts.isError ? "Unable to load accounts." : "No active posting accounts found."}
          addAction={cashOverQuickAdd.canAdd ? { label: "Add Account Title", onClick: cashOverQuickAdd.openDialog } : undefined}
          onChange={(value) => {
            const id = String(value || "");
            const option = cashOverOptions.find((item) => item.value === id);
            setDraft((current) => ({ ...current, cashOverAccountId: id, cashOverAccountCode: option?.label ?? "", cashOverAccountTitle: option?.name ?? "" }));
          }}
        />
      </FormField>
      <FormField label="Cash Short Account Title">
        <AppAdvancedDropdown
          readOnly={isReadonly}
          value={draft.cashShortAccountId ?? ""}
          options={cashShortOptions}
          placeholder="Select Cash Short Account Title"
          searchPlaceholder="Search account title or code"
          emptyMessage={postingAccounts.isError ? "Unable to load accounts." : "No active posting accounts found."}
          addAction={cashShortQuickAdd.canAdd ? { label: "Add Account Title", onClick: cashShortQuickAdd.openDialog } : undefined}
          onChange={(value) => {
            const id = String(value || "");
            const option = cashShortOptions.find((item) => item.value === id);
            setDraft((current) => ({ ...current, cashShortAccountId: id, cashShortAccountCode: option?.label ?? "", cashShortAccountTitle: option?.name ?? "" }));
          }}
        />
      </FormField>
      <FormField label="Project Name">
        <AppAdvancedDropdown
          readOnly={isReadonly}
          value={draft.projectId}
          options={withSavedOption(projectOptions, draft.projectId, draft.projectName)}
          placeholder="Select Project Name"
          searchPlaceholder="Search Project Name"
          emptyMessage={projects.isError ? "Unable to load projects." : "No projects found."}
          addAction={!isReadonly && canAddProject ? { label: "Add Project Name", onClick: () => setIsProjectDrawerOpen(true) } : undefined}
          onChange={(value) => {
            const id = String(value || "");
            const project = projects.data?.find((option) => option.projectId === id);
            setDraft((current) => ({ ...current, projectId: id, projectName: project?.projectName ?? "" }));
          }}
        />
      </FormField>
      <FormField label="Currency" required>
        <LockedField isLocked={showFundingLock} reason={FundCurrencyLockedHint}>
          <AppAdvancedDropdown
            readOnly={isLocked}
            value={draft.currencyCode}
            options={currency.currencyOptions}
            placeholder="Select Currency"
            searchPlaceholder="Search currency"
            onChange={(value) => setDraft((current) => ({ ...current, currencyCode: String(value || "") }))}
          />
        </LockedField>
      </FormField>
      <FormField label="Remarks" className="sm:col-span-2">
        <AppLimitedTextarea
          value={draft.remarks}
          readOnly={isReadonly}
          maxLength={500}
          onChange={(event) => setDraft({ ...draft, remarks: event.target.value })}
        />
      </FormField>
    </div>
      {!isLocked && isPartyDrawerOpen && (
        <PartiesDrawer
          isOpen
          isPending={partyStore.isMutating}
          records={partyStore.records}
          suggestedPartyType="Employee"
          title="Add Custodian Name"
          onAddRecord={partyStore.addRecord}
          onClose={() => setIsPartyDrawerOpen(false)}
          onCreateParty={(record) => {
            setDraft((current) =>
              applyFundCustodian(current, {
                partyId: record.id,
                name: getPartyDisplayName(record),
                defaultResponsibilityCenterId: record.defaultResponsibilityCenterId,
                defaultResponsibilityCenterName: record.defaultResponsibilityCenterName,
              }),
            );
            setIsPartyDrawerOpen(false);
          }}
        />
      )}
      {!isReadonly && isCenterDrawerOpen && (
        <ResponsibilityCenterDrawer
          isOpen
          mode="add"
          onClose={() => setIsCenterDrawerOpen(false)}
          onSaved={(center) => {
              setDraft((current) => ({ ...current, responsibilityCenterId: center.id, responsibilityCenterName: center.name, responsibilityCenterOverridden: true }));
            setIsCenterDrawerOpen(false);
          }}
        />
      )}
      {!isReadonly && isProjectDrawerOpen && (
        <ProjectMaintenanceDrawer
          isOpen
          mode="add"
          onClose={() => setIsProjectDrawerOpen(false)}
          onSaved={(project) => {
            setDraft((current) => ({ ...current, projectId: project.id, projectName: project.projectName }));
            setIsProjectDrawerOpen(false);
          }}
        />
      )}
      {fundAccount.isDialogOpen && (
        <ChartOfAccountsDrawer
          account={null}
          accounts={fundAccount.accountTree}
          postingAccountType="ASSET"
          isOpen
          isSaving={fundAccount.isSaving}
          mode="add"
          onClose={fundAccount.closeDialog}
          onSave={(values) => { void fundAccount.saveAccount(values); }}
        />
      )}
      {cashOverQuickAdd.isDialogOpen && (
        <ChartOfAccountsDrawer
          account={null}
          accounts={cashOverQuickAdd.accountTree}
          isOpen
          isSaving={cashOverQuickAdd.isSaving}
          mode="add"
          onClose={cashOverQuickAdd.closeDialog}
          onSave={(values) => { void cashOverQuickAdd.saveAccount(values); }}
        />
      )}
      {cashShortQuickAdd.isDialogOpen && (
        <ChartOfAccountsDrawer
          account={null}
          accounts={cashShortQuickAdd.accountTree}
          isOpen
          isSaving={cashShortQuickAdd.isSaving}
          mode="add"
          onClose={cashShortQuickAdd.closeDialog}
          onSave={(values) => { void cashShortQuickAdd.saveAccount(values); }}
        />
      )}
    </>
  );
}
