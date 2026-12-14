"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { HasAuthProfileModulePermission } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useChartAccountQuickAdd } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartAccountQuickAdd";
import { useAllAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import type { AccountType } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import { ChartOfAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsDrawer";
import {
  AccountDefaultsQueryKeys,
  fetchAccountDefaults,
  saveAccountDefaults,
} from "@gr8books/frontend/products/books/services/financial-setup/account-defaults/AccountDefaultsApi";
import type {
  AccountDefaultMapping,
  AccountDefaultRole,
  AccountDefaultsScope,
} from "@gr8books/frontend/products/books/types/financial-setup/account-defaults/AccountDefaultsTypes";

const card = "min-w-0 rounded-lg border border-darknavy/15 bg-white p-3 sm:p-5";

const roleKey = (role: Pick<AccountDefaultRole, "moduleCode" | "accountRole">) => `${role.moduleCode}:${role.accountRole}`;

/** The permission that unlocks editing on each screen (view-only otherwise). The wizard scope is always editable. */
const UpdatePermissionByScope: Record<Exclude<AccountDefaultsScope, "setup">, { moduleCode: string; action: string }> = {
  general: { moduleCode: "DFA", action: "update" },
  cashVoucher: { moduleCode: "CV_SETTINGS", action: "update" },
};

type AccountDefaultsFormProps = {
  scope: AccountDefaultsScope;
  /** page: read-only until Edit (needs the screen's update permission); wizard: always editable (Accounting Setup). */
  mode?: "page" | "wizard";
  /** Prefilled choices (for example AI suggestions in Accounting Setup), keyed by moduleCode:accountRole. */
  suggestedAccountIds?: Record<string, string>;
  saveLabel?: string;
  onSaved?: () => void;
  /** Reports whether a shown account differs from the saved one (unsaved picks or suggestions). */
  onDirtyChange?: (dirty: boolean) => void;
};

/** Account picker per system role, grouped by section. Used by Default Accounts (tax roles included), Cash Voucher Settings and Accounting Setup. */
export function AccountDefaultsForm({
  scope,
  mode = "page",
  suggestedAccountIds,
  saveLabel = "Save",
  onSaved,
  onDirtyChange,
}: AccountDefaultsFormProps) {
  const queryClient = useQueryClient();
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const rolesQuery = useQuery({ queryKey: AccountDefaultsQueryKeys.scope(scope), queryFn: () => fetchAccountDefaults(scope) });
  const accountsQuery = useAllAccountLookup();
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const isWizard = mode === "wizard";
  const updatePermission = scope === "setup" ? null : UpdatePermissionByScope[scope];
  const canUpdate =
    isWizard ||
    Boolean(
      updatePermission && HasAuthProfileModulePermission(authProfileQuery.data, updatePermission.moduleCode, updatePermission.action),
    );
  const isReadonly = !isWizard && !isEditing;
  const [addingRoleKey, setAddingRoleKey] = useState<string | null>(null);

  const roles = useMemo(() => rolesQuery.data ?? [], [rolesQuery.data]);
  // A saved account that still fits wins over a suggestion.
  const valueFor = (role: AccountDefaultRole) =>
    selected[roleKey(role)] ??
    (role.account && !role.issue ? role.account.id : (suggestedAccountIds?.[roleKey(role)] ?? role.account?.id ?? ""));
  const sections = useMemo(() => [...new Set(roles.map((role) => role.section))], [roles]);
  const isDirty = roles.some((role) => valueFor(role) !== (role.account?.id ?? ""));
  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);
  const quickAdd = useChartAccountQuickAdd({
    isReadonly,
    onSaved: async (accountId) => {
      const role = roles.find((item) => roleKey(item) === addingRoleKey);
      const refreshed = await accountsQuery.refetch();
      const account = refreshed.data?.find((item) => item.accountId === accountId);
      if (!role || !account || !optionsFor(role, refreshed.data).some((option) => option.value === accountId)) {
        toast.error("Account saved, but it cannot be used for this account role.");
        return false;
      }
      setSelected((current) => ({ ...current, [roleKey(role)]: accountId }));
      return true;
    },
  });
  const addingRole = roles.find((role) => roleKey(role) === addingRoleKey);

  if (rolesQuery.isPending) return <div className="p-6">Loading accounts...</div>;
  if (rolesQuery.error) return <div className="p-6">{getApiErrorMessage(rolesQuery.error, "Could not load the default accounts.")}</div>;

  const missingRequired = roles.filter((role) => role.required && !valueFor(role));

  function optionsFor(role: AccountDefaultRole, accounts = accountsQuery.data) {
    return (accounts ?? [])
      .filter(
        (account) =>
          Boolean(account.isPostingAccount) === role.postingAccount && (!role.accountType || account.accountType === role.accountType),
      )
      .map((account) => ({ value: account.accountId, name: account.accountTitle, label: account.accountCode }));
  }

  function cancelEdit() {
    setSelected({});
    setIsEditing(false);
  }

  async function save() {
    const mappings: AccountDefaultMapping[] = roles.flatMap((role) => {
      const chartAccountId = valueFor(role);
      return chartAccountId && chartAccountId !== role.account?.id
        ? [{ moduleCode: role.moduleCode, accountRole: role.accountRole, chartAccountId }]
        : [];
    });

    if (mappings.length === 0) {
      setIsConfirmOpen(false);
      setIsEditing(false);
      onSaved?.();
      return;
    }

    setSaving(true);
    try {
      const result = await saveAccountDefaults(scope, mappings);
      setSelected({});
      queryClient.setQueryData(AccountDefaultsQueryKeys.scope(scope), result.roles);
      toast.success(result.message);
      setIsConfirmOpen(false);
      setIsEditing(false);
      onSaved?.();
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, "Could not save the default accounts."));
    } finally {
      setSaving(false);
    }
  }

  const actions = (
    <>
      {!isReadonly && missingRequired.length > 0 && (
        <p className="text-sm text-red-600">{missingRequired.length} required account(s) still need a selection.</p>
      )}
      {isWizard ? (
        <button type="button" className={moduleHeaderActionClassNames.primary} disabled={saving} onClick={save}>
          {saving ? "Saving..." : saveLabel}
        </button>
      ) : isEditing ? (
        <>
          <button type="button" className={moduleHeaderActionClassNames.secondary} disabled={saving} onClick={cancelEdit}>
            Cancel
          </button>
          <button type="button" className={moduleHeaderActionClassNames.primary} disabled={saving} onClick={() => setIsConfirmOpen(true)}>
            {saveLabel}
          </button>
        </>
      ) : canUpdate ? (
        <button
          type="button"
          className={moduleHeaderActionClassNames.primary}
          data-spotlight-id="account-defaults-edit"
          onClick={() => setIsEditing(true)}
        >
          Edit
        </button>
      ) : null}
    </>
  );

  return (
    <div className="grid gap-3" data-tour="account-defaults-form">
      {sections.map((section) => (
        <div key={section} className={card}>
          <h3 className="mb-3 font-semibold">{section}</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {roles
              .filter((role) => role.section === section)
              .map((role) => {
                const value = valueFor(role);
                const changed = value !== (role.account?.id ?? "");
                return (
                  <div key={roleKey(role)} className="grid min-w-0 gap-1">
                    <label className="flex items-center gap-1 text-sm font-semibold">
                      {role.label}
                      {role.required && (
                        <span className="text-red-600" aria-label="required">
                          *
                        </span>
                      )}
                    </label>
                    <AppAdvancedDropdown
                      className="w-full min-w-0"
                      disabled={isReadonly}
                      readOnly={isReadonly}
                      options={optionsFor(role)}
                      value={value}
                      placeholder={role.postingAccount ? "Select a posting account" : "Select a group account"}
                      searchPlaceholder="Search account code or title"
                      emptyMessage="No matching accounts."
                      addAction={
                        quickAdd.canAdd && role.postingAccount
                          ? {
                              label: "Add Account Title",
                              onClick: () => {
                                setAddingRoleKey(roleKey(role));
                                quickAdd.openDialog();
                              },
                            }
                          : undefined
                      }
                      onChange={(next) => setSelected((current) => ({ ...current, [roleKey(role)]: typeof next === "string" ? next : "" }))}
                    />
                    <p className="text-xs text-darknavy/60">{role.description}</p>
                    {!changed && role.issue && (
                      <p className="text-xs text-red-600">
                        {role.label} {role.issue}.
                      </p>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      ))}
      <div className="flex flex-wrap items-center justify-end gap-3">{actions}</div>
      {quickAdd.isDialogOpen && (
        <ChartOfAccountsDrawer
          account={null}
          accounts={quickAdd.accountTree}
          postingAccountType={(addingRole?.accountType ?? undefined) as AccountType | undefined}
          isOpen
          isSaving={quickAdd.isSaving}
          mode="add"
          onClose={quickAdd.closeDialog}
          onSave={(values) => {
            void quickAdd.saveAccount(values);
          }}
        />
      )}
      <AppDialog
        isOpen={isConfirmOpen}
        isPending={saving}
        title="Save changes?"
        description="Modules will use the selected accounts from now on."
        confirmLabel="Save"
        iconTone="save"
        onCancel={() => setIsConfirmOpen(false)}
        onConfirm={() => void save()}
      />
    </div>
  );
}
