"use client";

import toast from "react-hot-toast";
import { useState, type Dispatch, type SetStateAction } from "react";
import {
  FundAccountingMethodDescriptions,
  FundAccountingMethodLabels,
  FundAccountingMethodLockedHint,
  FundAccountingMethodOptions,
  FundClassificationLabels,
  FundClassificationOptions,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/fund-maintenance/FundMaintenanceConstants";
import { applyFundCustodian } from "@gr8books/frontend/products/books/data/financial-maintenance/fund-maintenance/FundMaintenanceData";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { useChartAccountQuickAdd } from "@gr8books/frontend/products/books/hooks/financial-maintenance/charts-of-accounts/useChartAccountQuickAdd";
import { useFundAccountTitle } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundAccountTitle";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/charts-of-accounts/useChartOfAccountsLookup";
import { useProjectMaintenanceLookup, useProjectMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useEmployeeLookup } from "@gr8books/frontend/products/books/hooks/party-management/usePartyLookup";
import type { FundAccountingMethod, FundClassification, FundDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";
import { ChartsOfAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/charts-of-accounts/ChartsOfAccountsDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/project-maintenance/ProjectMaintenanceDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

/** Keeps a saved choice visible when the lookup no longer lists it (e.g. a center that became inactive). */
function withSavedOption(options: { value: string; name: string; label?: string }[], value: string, name: string, label?: string) {
  return value && !options.some((option) => option.value === value) ? [{ value, name: name || "Selected", label }, ...options] : options;
}

export function FundMaintenanceFields({
  draft,
  setDraft,
  mode,
  fundCode,
  isFundingLocked,
}: {
  draft: FundDraft;
  setDraft: Dispatch<SetStateAction<FundDraft>>;
  mode: "add" | "edit" | "view";
  fundCode?: string;
  isFundingLocked: boolean;
}) {
  const isReadonly = mode === "view";
  // Custodian, center and currency change only through a controlled turnover once the fund is funded.
  const isLocked = isReadonly || isFundingLocked;
  const employees = useEmployeeLookup({ detail: "complete" }, { enabled: !isLocked });
  const centers = useResponsibilityCenterLookup({ status: "ACTIVE" }, { enabled: !isLocked });
  const fundAccount = useFundAccountTitle({ draft, setDraft, isReadonly });
  const projects = useProjectMaintenanceLookup();
  // Overages are revenue; shortages are expenses (the backend checks both).
  const revenueAccounts = usePostingAccountLookup({ accountType: "REVENUE" }, { enabled: !isReadonly });
  const expenseAccounts = usePostingAccountLookup({ accountType: "EXPENSE" }, { enabled: !isReadonly });
  const cashOverOptions = withSavedOption(
    (revenueAccounts.data ?? []).map((account) => ({ value: account.accountId, name: account.accountTitle, label: account.accountCode })),
    draft.cashOverAccountId ?? "",
    draft.cashOverAccountTitle ?? "",
    draft.cashOverAccountCode,
  );
  const cashOverQuickAdd = useChartAccountQuickAdd({
    isReadonly,
    onSaved: async (accountId) => {
      const revenue = await revenueAccounts.refetch();
      const account = revenue.data?.find((item) => item.accountId === accountId);
      if (!account) {
        toast.error("Account saved, but only active posting revenue accounts can be used as the Cash Over Account.");
        return false;
      }
      setDraft((current) => ({ ...current, cashOverAccountId: account.accountId, cashOverAccountCode: account.accountCode, cashOverAccountTitle: account.accountTitle }));
      return true;
    },
  });
  const cashShortOptions = withSavedOption(
    (expenseAccounts.data ?? []).map((account) => ({ value: account.accountId, name: account.accountTitle, label: account.accountCode })),
    draft.cashShortAccountId ?? "",
    draft.cashShortAccountTitle ?? "",
    draft.cashShortAccountCode,
  );
  const cashShortQuickAdd = useChartAccountQuickAdd({
    isReadonly,
    onSaved: async (accountId) => {
      const expense = await expenseAccounts.refetch();
      const account = expense.data?.find((item) => item.accountId === accountId);
      if (!account) {
        toast.error("Account saved, but only active posting expense accounts can be used as the Cash Short Account.");
        return false;
      }
      setDraft((current) => ({ ...current, cashShortAccountId: account.accountId, cashShortAccountCode: account.accountCode, cashShortAccountTitle: account.accountTitle }));
      return true;
    },
  });
  const currency = useTransactionCurrency();
  const partyStore = usePartyManagementStore();
  const canAddCenter = useResponsibilityCenterStore((state) => state.permissions.canCreate);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isCenterDrawerOpen, setIsCenterDrawerOpen] = useState(false);
  const canAddProject = useProjectMaintenanceStore((state) => state.permissions.canCreate);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);

  const employeeOptions = (employees.data ?? [])
    .filter((option) => option.status?.toUpperCase() === "ACTIVE")
    .map((option) => ({ value: option.partyId, name: option.partyName, label: option.partyCode }));
  const centerOptions = (centers.data ?? []).map((option) => ({ value: option.centerId, name: option.name, label: option.code }));
  const projectOptions = (projects.data ?? []).map((option) => ({ value: option.projectId, name: option.projectName, label: option.projectCode }));

  return (
    <>
    <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">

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
          <input value={FundClassificationLabels[draft.classification]} readOnly />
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
      </FormField>
      <FormField label="Responsibility Center" required>
        <AppAdvancedDropdown
          readOnly={isLocked}
          value={draft.responsibilityCenterId}
          options={withSavedOption(centerOptions, draft.responsibilityCenterId, draft.responsibilityCenterName)}
          placeholder="Select Responsibility Center"
          searchPlaceholder="Search Responsibility Center"
          addAction={!isLocked && canAddCenter ? { label: "Add Responsibility Center", onClick: () => setIsCenterDrawerOpen(true) } : undefined}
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
      <FormField
        label="Accounting Method"
        required
        labelHelp={FundAccountingMethodOptions.map((option) => (
          <span key={option.value} className="mb-2 block last:mb-0">
            <strong>{option.name}:</strong> {FundAccountingMethodDescriptions[option.value]}
          </span>
        ))}
        helper={isFundingLocked ? FundAccountingMethodLockedHint : undefined}
      >
        {isLocked ? (
          <input value={FundAccountingMethodLabels[draft.accountingMethod]} readOnly />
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
      <FormField label="Cash Over Account Title">
        <AppAdvancedDropdown
          readOnly={isReadonly}
          value={draft.cashOverAccountId ?? ""}
          options={cashOverOptions}
          placeholder="Select Cash Over Account Title"
          searchPlaceholder="Search account title or code"
          emptyMessage={revenueAccounts.isError ? "Unable to load accounts." : "No revenue posting accounts found."}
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
          emptyMessage={expenseAccounts.isError ? "Unable to load accounts." : "No expense posting accounts found."}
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
        <AppAdvancedDropdown
          readOnly={isLocked}
          value={draft.currencyCode}
          options={currency.currencyOptions}
          placeholder="Select Currency"
          searchPlaceholder="Search currency"
          onChange={(value) => setDraft((current) => ({ ...current, currencyCode: String(value || "") }))}
        />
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
        <PartyManagementDrawer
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
      {!isLocked && isCenterDrawerOpen && (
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
        <ChartsOfAccountsDrawer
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
        <ChartsOfAccountsDrawer
          account={null}
          accounts={cashOverQuickAdd.accountTree}
          postingAccountType="REVENUE"
          isOpen
          isSaving={cashOverQuickAdd.isSaving}
          mode="add"
          onClose={cashOverQuickAdd.closeDialog}
          onSave={(values) => { void cashOverQuickAdd.saveAccount(values); }}
        />
      )}
      {cashShortQuickAdd.isDialogOpen && (
        <ChartsOfAccountsDrawer
          account={null}
          accounts={cashShortQuickAdd.accountTree}
          postingAccountType="EXPENSE"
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
