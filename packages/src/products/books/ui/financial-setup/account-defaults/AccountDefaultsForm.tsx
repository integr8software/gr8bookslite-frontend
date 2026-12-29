"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { HasAuthProfileModulePermission } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useChartAccountQuickAdd } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartAccountQuickAdd";
import { useAllAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import type { AccountType } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import { AccountDefaultRoleGroups } from "@gr8books/frontend/products/books/constants/financial-setup/account-defaults/AccountDefaultsConstants";
import { SetupLoadError } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupLoadError";
import { SetupSectionList } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupSectionList";
import { SetupHelp } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupHelp";
import { AiSuggestionStatus } from "@gr8books/frontend/products/books/ui/accounting-setup/AiSuggestionStatus";
import { ChartOfAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsDrawer";
import { createSuggestedAccountFormValues } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsFormHelpers";
import { FetchNextChartAccountCode, SaveChartAccount } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsApi";
import { ChartOfAccountsScope } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsQueryKeys";
import { fetchNewAccountSuggestions } from "@gr8books/frontend/products/books/services/accounting-setup/AccountingSetupApi";
import type { NewAccountSuggestion } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";
import type { AccountLevel } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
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

const card = "min-w-0 rounded-lg border border-darknavy/15 bg-white p-3 sm:p-4";
const wizardCard = "min-h-[calc(100dvh-21rem)] min-w-0 rounded-none border border-black/10 bg-white p-3 sm:p-4";
const dropdownStyle = { height: "2rem", minHeight: "2rem", borderRadius: 0 };

const roleKey = (role: Pick<AccountDefaultRole, "moduleCode" | "accountRole">) => `${role.moduleCode}:${role.accountRole}`;

const UpdatePermissionByScope: Record<Exclude<AccountDefaultsScope, "setup">, { moduleCode: string; action: string }> = {
  general: { moduleCode: "DFA", action: "update" },
};

export type AccountDefaultsExtraSettings = {
  section: string;
  isDirty: boolean;
  render: (isReadonly: boolean) => ReactNode;
  save: () => Promise<void>;
  reset: () => void;
};

type AccountDefaultsFormProps = {
  scope: AccountDefaultsScope;
  mode?: "page" | "wizard";
  suggestedAccountIds?: Record<string, string>;
  suggestionsLoading?: boolean;
  saveLabel?: string;
  onSaved?: () => void;
  onDirtyChange?: (dirty: boolean) => void;
  renderActions?: (actions: ReactNode) => ReactNode;
  renderHeader?: (actions: ReactNode) => ReactNode;
  onMissingCountChange?: (count: number) => void;
  extraSettings?: AccountDefaultsExtraSettings;
};

export function AccountDefaultsForm({
  scope,
  mode = "page",
  suggestedAccountIds,
  suggestionsLoading = false,
  saveLabel = "Save",
  onSaved,
  onDirtyChange,
  renderActions,
  renderHeader,
  onMissingCountChange,
  extraSettings,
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
  const [addingName, setAddingName] = useState("");

  const roles = useMemo(() => rolesQuery.data ?? [], [rolesQuery.data]);
  const valueFor = (role: AccountDefaultRole) => selected[roleKey(role)] ?? role.account?.id ?? suggestedAccountIds?.[roleKey(role)] ?? "";
  const replacementFor = (role: AccountDefaultRole) => {
    const suggested = suggestedAccountIds?.[roleKey(role)];
    return suggested && role.account && suggested !== role.account.id && selected[roleKey(role)] === undefined ? suggested : null;
  };
  const sections = useMemo(() => [...new Set(roles.map((role) => role.section))], [roles]);
  const needsAccount = (role: AccountDefaultRole) =>
    role.required && (!valueFor(role) || Boolean(role.issue && valueFor(role) === role.account?.id));
  const [pickedSection, setPickedSection] = useState<string | null>(null);
  const activeSection = pickedSection ?? sections[0];
  const shownSections = isWizard ? sections.filter((section) => section === activeSection) : sections;
  const groupsOf = (section: string) => {
    const inSection = roles.filter((role) => role.section === section);
    const groups = (isWizard ? (AccountDefaultRoleGroups[section] ?? []) : []).map(({ title, roles: keys }) => ({
      title,
      roles: keys.flatMap((key) => inSection.find((role) => roleKey(role) === key) ?? []),
    }));
    const grouped = new Set(groups.flatMap((group) => group.roles));
    return [...groups, { title: "", roles: inSection.filter((role) => !grouped.has(role)) }].filter((group) => group.roles.length > 0);
  };
  const missingIn = (section: string) => roles.filter((role) => role.section === section && needsAccount(role)).length;
  const isDirty = roles.some((role) => valueFor(role) !== (role.account?.id ?? "")) || Boolean(extraSettings?.isDirty);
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

  const [newSuggestions, setNewSuggestions] = useState<NewAccountSuggestion[] | null>(null);
  const [newSuggestionsState, setNewSuggestionsState] = useState<"idle" | "loading" | "failed">("idle");
  const [creatingRoles, setCreatingRoles] = useState<string[]>([]);
  const missingRoleKeys = roles.filter((role) => role.required && !valueFor(role)).map(roleKey);
  const missingCount = rolesQuery.data ? missingRoleKeys.length : null;
  useEffect(() => {
    if (missingCount !== null) onMissingCountChange?.(missingCount);
  }, [missingCount, onMissingCountChange]);
  const usedPostingIds = new Set(
    roles
      .filter((role) => role.postingAccount)
      .map(valueFor)
      .filter(Boolean),
  );
  const canSuggestNew = isWizard && quickAdd.canAdd && Boolean(suggestedAccountIds) && accountsQuery.isSuccess && Boolean(rolesQuery.data);
  const askedNewSuggestions = useRef(false);
  function askNewSuggestions() {
    setNewSuggestionsState("loading");
    fetchNewAccountSuggestions(missingRoleKeys, [...usedPostingIds])
      .then((items) => {
        setNewSuggestions(items);
        setNewSuggestionsState("idle");
      })
      .catch(() => setNewSuggestionsState("failed"));
  }
  useEffect(() => {
    if (!canSuggestNew || suggestionsLoading || newSuggestions !== null || askedNewSuggestions.current) return;
    askedNewSuggestions.current = true;
    if (missingRoleKeys.length === 0) {
      setNewSuggestions([]);
      return;
    }
    askNewSuggestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canSuggestNew, suggestionsLoading, newSuggestions]);
  const openSuggestions = (newSuggestions ?? []).filter(
    (item) =>
      missingRoleKeys.includes(item.role) &&
      !(
        item.existingAccountId &&
        usedPostingIds.has(item.existingAccountId) &&
        roles.find((role) => roleKey(role) === item.role)?.postingAccount
      ),
  );

  async function applyNewSuggestion(item: NewAccountSuggestion) {
    if (item.existingAccountId) {
      setSelected((current) => ({ ...current, [item.role]: item.existingAccountId! }));
      return true;
    }
    if (!item.parentId || !item.accountType || !item.accountLevel) return false;
    setCreatingRoles((current) => [...current, item.role]);
    try {
      const freshCode = await FetchNextChartAccountCode({ accountLevel: item.accountLevel as AccountLevel, parentAccountId: item.parentId }).catch(() => "");
      const saved = await SaveChartAccount(
        createSuggestedAccountFormValues({
          parentId: item.parentId,
          accountCode: freshCode || item.accountCode,
          accountTitle: item.accountTitle,
          accountType: item.accountType as AccountType,
          accountLevel: item.accountLevel as AccountLevel,
          isPostingAccount: Boolean(item.isPostingAccount),
        }),
      );
      await queryClient.invalidateQueries({ queryKey: ChartOfAccountsScope });
      await accountsQuery.refetch();
      setSelected((current) => ({ ...current, [item.role]: saved.id }));
      return true;
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, `Could not create ${item.accountTitle}.`));
      return false;
    } finally {
      setCreatingRoles((current) => current.filter((role) => role !== item.role));
    }
  }

  const suggestionsIn = (section: string) =>
    openSuggestions.filter((item) => roles.find((role) => roleKey(role) === item.role)?.section === section);

  async function applyAllNewSuggestions(items = openSuggestions) {
    let created = 0;
    for (const item of items) if (await applyNewSuggestion(item)) created += 1;
    if (created > 0) toast.success(`${created} account${created === 1 ? "" : "s"} set. Save this step to keep them.`);
  }

  if (rolesQuery.isPending || rolesQuery.error) {
    return (
      <>
        {renderHeader?.(null)}
        <div className="p-6">
          {rolesQuery.error ? (
            <SetupLoadError error={rolesQuery.error} fallback="Could not load the default accounts." onRetry={() => void rolesQuery.refetch()} />
          ) : (
            "Loading accounts..."
          )}
        </div>
      </>
    );
  }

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
    extraSettings?.reset();
    setIsEditing(false);
  }

  async function save() {
    const incomplete = isWizard ? roles.find(needsAccount) : undefined;
    if (incomplete) setPickedSection(incomplete.section);
    const mappings: AccountDefaultMapping[] = roles.flatMap((role) => {
      const chartAccountId = valueFor(role);
      return chartAccountId && chartAccountId !== role.account?.id
        ? [{ moduleCode: role.moduleCode, accountRole: role.accountRole, chartAccountId }]
        : [];
    });

    if (mappings.length === 0 && !extraSettings?.isDirty) {
      setIsConfirmOpen(false);
      setIsEditing(false);
      onSaved?.();
      return;
    }

    setSaving(true);
    try {
      if (extraSettings?.isDirty) await extraSettings.save();
      if (mappings.length > 0) {
        const result = await saveAccountDefaults(scope, mappings);
        setSelected({});
        queryClient.setQueryData(AccountDefaultsQueryKeys.scope(scope), result.roles);
        toast.success(result.message);
      } else {
        toast.success("Settings saved.");
      }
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
          <button
            type="button"
            className={moduleHeaderActionClassNames.primary}
            disabled={saving || missingRequired.length > 0}
            onClick={() => setIsConfirmOpen(true)}
          >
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
    <div className="account-defaults-form grid gap-3" data-tour="account-defaults-form">
      {renderHeader?.(actions)}
      <AiSuggestionStatus
        loading={newSuggestionsState === "loading" && missingRoleKeys.length > 0}
        loadingText="AI is looking for accounts for the fields that are still empty."
        failedText={
          newSuggestionsState === "failed" && missingRoleKeys.length > 0
            ? "AI did not answer for the fields that are still empty. Choose their accounts yourself, or try again."
            : null
        }
        onRetry={askNewSuggestions}
      />
      {openSuggestions.length > 0 && !isReadonly && (
        <div className="flex flex-wrap items-center gap-2 border border-violet-200 bg-violet-50 px-3 py-2 text-sm text-violet-900">
          <span>
            AI has {openSuggestions.length} account{openSuggestions.length === 1 ? "" : "s"} for empty fields: existing ones to use, or new
            ones to add to your chart. Each is shown under its field.
          </span>
          <button
            type="button"
            className={moduleHeaderActionClassNames.secondary}
            disabled={creatingRoles.length > 0}
            onClick={() => void applyAllNewSuggestions()}
          >
            Use all suggestions ({openSuggestions.length})
          </button>
        </div>
      )}
      <div className={isWizard ? "grid min-w-0 items-start gap-3 lg:grid-cols-[15rem_minmax(0,1fr)]" : "contents"}>
        {isWizard && (
          <SetupSectionList
            label="Default account sections"
            items={sections.map((section) => ({ id: section, label: section, attention: missingIn(section) > 0 }))}
            currentId={activeSection}
            onSelect={setPickedSection}
          />
        )}
        {shownSections.map((section) => (
          <div key={section} className={isWizard ? wizardCard : card}>
            <div className={joinClasses("flex flex-wrap items-center gap-3", isWizard ? "mb-4 border-b border-black/10 pb-3" : "mb-2")}>
              <h3 className={joinClasses("font-semibold", isWizard && "text-lg")}>{section}</h3>
              {isWizard &&
                (missingIn(section) > 0 ? (
                  <span className="bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-900">{missingIn(section)} required missing</span>
                ) : (
                  <span className="bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800">Required accounts complete</span>
                ))}
              {!isReadonly && suggestionsIn(section).length > 0 && (
                <button
                  type="button"
                  className={joinClasses(moduleHeaderActionClassNames.secondary, "ml-auto")}
                  disabled={creatingRoles.length > 0}
                  onClick={() => void applyAllNewSuggestions(suggestionsIn(section))}
                >
                  <Sparkles aria-hidden className="size-4" /> Create Account Title Suggestions ({suggestionsIn(section).length})
                </button>
              )}
            </div>
            {groupsOf(section).map((group, index) => (
              <div key={group.title} className={joinClasses(index > 0 && "mt-5 border-t border-black/10 pt-4")}>
                {group.title && <h4 className="mb-2 text-sm font-semibold text-black/60">{group.title}</h4>}
                <div
                  className={joinClasses(
                    "grid gap-x-4 gap-y-3 md:grid-cols-2",
                    isWizard ? "xl:grid-cols-3 2xl:grid-cols-4" : section === "Item Categories" ? "xl:grid-cols-4" : "xl:grid-cols-3",
                  )}
                >
                  {group.roles.map((role) => {
                    const value = valueFor(role);
                    const changed = value !== (role.account?.id ?? "");
                    const replacement = replacementFor(role);
                    const replacementAccount = replacement
                      ? accountsQuery.data?.find((account) => account.accountId === replacement)
                      : undefined;
                    const autoFilled = !role.account && selected[roleKey(role)] === undefined && Boolean(value);
                    return (
                      <div key={roleKey(role)} className="grid min-w-0 content-start gap-0.5">
                        <div className="flex min-h-6 items-center gap-0.5 [&_button_svg]:-translate-y-px">
                          <label className="flex items-center gap-1 text-sm font-semibold">
                            {role.label}
                            {role.required && (
                              <span className="text-red-600" aria-label="required">
                                *
                              </span>
                            )}
                          </label>
                          {role.description && <SetupHelp title={role.label}>{role.description}</SetupHelp>}
                        </div>
                        <AppAdvancedDropdown
                          className="w-full min-w-0"
                          controlStyle={dropdownStyle}
                          disabled={isReadonly}
                          options={optionsFor(role)}
                          value={value}
                          placeholder={role.postingAccount ? "Select a posting account" : "Select a group account"}
                          searchPlaceholder="Search account code or title"
                          emptyMessage="No matching accounts."
                          addAction={
                            quickAdd.canAdd
                              ? {
                                  label: "Add Account Title",
                                  onClick: (searchText) => {
                                    setAddingRoleKey(roleKey(role));
                                    setAddingName(searchText);
                                    quickAdd.openDialog();
                                  },
                                }
                              : undefined
                          }
                          onChange={(next) =>
                            setSelected((current) => ({ ...current, [roleKey(role)]: typeof next === "string" ? next : "" }))
                          }
                        />
                        {autoFilled && (
                          <p className="text-xs text-violet-800">Suggested from your chart; it is saved only when you save this step.</p>
                        )}
                        {!changed && role.issue && (
                          <p className="text-xs text-red-600">
                            {role.label} {role.issue}.
                          </p>
                        )}
                        {replacementAccount && !isReadonly && (
                          <div className="flex flex-wrap items-center gap-2 border border-violet-200 bg-violet-50 px-2 py-1 text-xs text-violet-900">
                            <span>
                              Current: {role.account?.accountTitle ?? role.account?.id}. Suggested: {replacementAccount.accountCode}{" "}
                              {replacementAccount.accountTitle}.
                              {role.issue
                                ? ` Reason: the current account ${role.issue}.`
                                : " Reason: it fits this role better by its account group."}
                            </span>
                            <button
                              type="button"
                              className="font-semibold underline"
                              onClick={() => setSelected((current) => ({ ...current, [roleKey(role)]: replacementAccount.accountId }))}
                            >
                              Use suggestion
                            </button>
                          </div>
                        )}
                        {(() => {
                          const proposal = !value ? openSuggestions.find((item) => item.role === roleKey(role)) : undefined;
                          if (!proposal) return null;
                          const creating = creatingRoles.includes(proposal.role);
                          return (
                            <div className="flex flex-wrap items-center gap-2 border border-violet-200 bg-violet-50 px-2 py-1 text-xs text-violet-900">
                              <span>
                                {proposal.existingAccountId
                                  ? `Suggested (AI): use ${proposal.accountCode} ${proposal.accountTitle}.`
                                  : `Suggested new (AI): ${proposal.accountCode} ${proposal.accountTitle} under ${proposal.parentCode} ${proposal.parentTitle}.`}
                              </span>
                              <button
                                type="button"
                                className="font-semibold underline"
                                disabled={creating}
                                onClick={() => void applyNewSuggestion(proposal)}
                              >
                                {creating ? "Creating..." : proposal.existingAccountId ? "Use it" : "Create"}
                              </button>
                            </div>
                          );
                        })()}
                        {!isReadonly && role.required && !value && !openSuggestions.some((item) => item.role === roleKey(role)) && (
                          <p className="text-xs text-black/60">
                            {accountsQuery.isFetching ? (
                              "Loading your accounts..."
                            ) : suggestionsLoading || newSuggestionsState === "loading" ? (
                              "Waiting for an AI suggestion. You can also choose an account now."
                            ) : newSuggestionsState === "failed" ? (
                              "Choose an account from the list, or use Add Account Title to create one."
                            ) : optionsFor(role).length > 0 ? (
                              "No suggestion fits this role. Choose an account from the list, or use Add Account Title to create one."
                            ) : (
                              <>
                                No account fits yet. Use Add Account Title in the list to create one, for example &quot;{role.label}&quot;.
                              </>
                            )}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {extraSettings?.section === section && (
              <div className="mt-5 grid gap-x-4 gap-y-3 border-t border-black/10 pt-4 md:grid-cols-2 xl:grid-cols-3">{extraSettings.render(isReadonly)}</div>
            )}
          </div>
        ))}
      </div>
      {renderActions
        ? renderActions(actions)
        : !renderHeader && <div className="flex flex-wrap items-center justify-end gap-3">{actions}</div>}
      {quickAdd.isDialogOpen && (
        <ChartOfAccountsDrawer
          account={null}
          accounts={quickAdd.accountTree}
          postingAccountType={addingRole?.postingAccount ? ((addingRole.accountType ?? undefined) as AccountType | undefined) : undefined}
          prefill={{
            ...(addingName ? { accountName: addingName } : {}),
            ...(addingRole && !addingRole.postingAccount
              ? {
                  isPostingAccount: false,
                  accountLevel: "",
                  ...(addingRole.accountType ? { accountType: addingRole.accountType as AccountType } : {}),
                }
              : {}),
          }}
          requireUniqueTitle={isWizard}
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
