"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { GripVertical, Pencil, Plus, Power, Trash2 } from "lucide-react";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { HasAuthProfileModulePermission } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { AccountingSetupStepCardClassName } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { accountToFormValues } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsMappers";
import { ChartOfAccountsModuleCode } from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import {
  DeleteChartAccount,
  FetchChartAccountsTree,
  SaveChartAccount,
  UpdateChartAccountStatus,
} from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsApi";
import { ChartOfAccountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsQueryKeys";
import type { ChartAccount, ChartAccountFormValues } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";
import { SetupHelp } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupHelp";
import { SetupLoadError } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupLoadError";
import { ChartOfAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsDrawer";

const control = "h-9 min-w-0 rounded-none border border-black/15 bg-white px-2 text-sm";
/** Bordered cells, so each account line reads on its own (decision 2026-12-16). */
const cell = "border border-black/10 px-2 py-1.5";

const flatten = (accounts: ChartAccount[], depth = 0): Array<{ account: ChartAccount; depth: number }> =>
  accounts.flatMap((account) => [{ account, depth }, ...flatten(account.children ?? [], depth + 1)]);

type Filter = { type: string; group: string; issues: boolean };
type Pending = { kind: "delete" | "status"; account: ChartAccount } | null;

/**
 * Step 1 once a chart is saved, on both paths: the saved chart as a tree with search and filters (code and title, group, account
 * type, issues). Accounts can be added, edited, moved to another group, deactivated or deleted through the Chart of Accounts module,
 * which refuses changes that would break a mapping or a record. Default Accounts and setup rows are checked again after each change.
 */
export function StandardChartStep({ wizard }: { wizard: AccountingSetupWizard }) {
  const queryClient = useQueryClient();
  const companyId = useAppStore((state) => state.activeCompanyId);
  const accessToken = useAppStore((state) => state.accessToken);
  const profile = useAuthProfileQuery({ accessToken }).data;
  const can = (action: string) => HasAuthProfileModulePermission(profile, ChartOfAccountsModuleCode, action);
  const treeQuery = useQuery({ queryKey: ChartOfAccountsQueryKeys.tree(companyId), queryFn: FetchChartAccountsTree });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>({ type: "", group: "", issues: false });
  const [editing, setEditing] = useState<{ account: ChartAccount | null; parent: ChartAccount | null } | null>(null);
  const [saving, setSaving] = useState(false);
  const [pending, setPending] = useState<Pending>(null);
  // Drag and drop (decision 2026-12-16): a posting account dropped on a group moves under it, saved like "Edit or move".
  const [dragging, setDragging] = useState<ChartAccount | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const canMove = (target: ChartAccount) =>
    Boolean(dragging) && !target.isPostingAccount && target.id !== dragging?.parentId && target.accountType === dragging?.accountType;
  const all = useMemo(() => flatten(treeQuery.data ?? []), [treeQuery.data]);

  // Issues: an account a Default Accounts role uses but that no longer fits it, with the reason and a fix.
  const issueById = useMemo(() => {
    const map = new Map<string, string>();
    wizard.setupRoles.forEach((role) => {
      if (role.account && role.issue) map.set(role.account.id, `${role.label} ${role.issue}. Fix: change this account, or choose another one in Default Accounts.`);
    });
    return map;
  }, [wizard.setupRoles]);
  const groups = all.filter(({ account }) => !account.isPostingAccount);
  const groupMembers = useMemo(() => {
    if (!filter.group) return null;
    const root = all.find(({ account }) => account.id === filter.group)?.account;
    return new Set(root ? flatten([root]).map(({ account }) => account.id) : []);
  }, [all, filter.group]);
  const term = search.trim().toLowerCase();
  const rows = all.filter(({ account }) => {
    if (term && !`${account.accountNumber} ${account.accountName}`.toLowerCase().includes(term)) return false;
    if (filter.type && account.accountType !== filter.type) return false;
    if (groupMembers && !groupMembers.has(account.id)) return false;
    return !filter.issues || issueById.has(account.id);
  });

  async function afterChange(message: string) {
    await queryClient.invalidateQueries({ queryKey: ChartOfAccountsQueryKeys.tree(companyId) });
    await wizard.refreshAccounts();
    toast.success(message);
  }

  async function save(values: ChartAccountFormValues) {
    setSaving(true);
    try {
      await SaveChartAccount(values, editing?.account ?? null);
      setEditing(null);
      await afterChange(editing?.account ? "Account saved." : "Account added.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save the account."));
    } finally {
      setSaving(false);
    }
  }

  async function moveUnder(account: ChartAccount, group: ChartAccount) {
    setDragging(null);
    setDropTargetId(null);
    if (group.accountType !== account.accountType) {
      toast.error(`${account.accountName} is ${account.accountType.toLowerCase()}; move it under a ${account.accountType.toLowerCase()} group.`);
      return;
    }
    setSaving(true);
    try {
      await SaveChartAccount({ ...accountToFormValues(account), parentId: group.id }, account);
      await afterChange(`${account.accountName} moved under ${group.accountName}.`);
    } catch (error) {
      // The Chart of Accounts module refuses a move that would break a mapping or a record; nothing changes.
      toast.error(getApiErrorMessage(error, "Could not move the account."));
    } finally {
      setSaving(false);
    }
  }

  async function confirmPending() {
    if (!pending) return;
    setSaving(true);
    try {
      if (pending.kind === "delete") await DeleteChartAccount(pending.account.id);
      else await UpdateChartAccountStatus(pending.account.id, pending.account.status === "Active" ? "Inactive" : "Active");
      setPending(null);
      await afterChange(pending.kind === "delete" ? "Account deleted." : "Account status changed.");
    } catch (error) {
      // The Chart of Accounts module refuses an account that a mapping, record or transaction uses; nothing changes.
      toast.error(getApiErrorMessage(error, "Could not change the account."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={AccountingSetupStepCardClassName}>
      <div data-spotlight-id="accounting-setup-step-intro" className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-semibold">{wizard.showStandardSteps ? "Standard Chart of Accounts" : "Your Chart of Accounts"}</h2>
        <SetupHelp title="Chart of Accounts">
          This chart is already saved. Search and filter it, add accounts, edit them, drag a posting account onto a group to move it there
          (or use Edit or move), deactivate or delete them. An
          account that a Default Account, record or transaction uses cannot be deleted. To choose another chart, use Start over.
        </SetupHelp>
        <span className="ml-auto bg-black/5 px-3 py-1 text-xs font-semibold text-black/70">{wizard.status?.chartAccountCount ?? 0} accounts saved</span>
      </div>

      <div data-spotlight-id="accounting-setup-step-actions" className="mt-4 flex flex-wrap items-center gap-2 border border-black/10 bg-offwhite/60 p-2 text-sm">
        <input type="search" aria-label="Search accounts" placeholder="Search code or title" className={`${control} w-full max-w-xs`} value={search} onChange={(event) => setSearch(event.target.value)} />
        <select aria-label="Filter by group" className={`${control} max-w-[14rem]`} value={filter.group} onChange={(event) => setFilter({ ...filter, group: event.target.value })}>
          <option value="">All groups</option>
          {groups.map(({ account, depth }) => (
            <option key={account.id} value={account.id}>
              {" ".repeat(depth * 2)}
              {account.accountNumber} {account.accountName}
            </option>
          ))}
        </select>
        <select aria-label="Filter by account type" className={control} value={filter.type} onChange={(event) => setFilter({ ...filter, type: event.target.value })}>
          <option value="">All types</option>
          {["ASSET", "LIABILITY", "EQUITY", "REVENUE", "EXPENSE"].map((type) => (
            <option key={type} value={type}>
              {type.charAt(0) + type.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
        {/* Same h-9 box as the search and selects, so the toolbar reads as one aligned line. */}
        <label
          data-spotlight-id={issueById.size > 0 ? "accounting-setup-step-problem" : undefined}
          className="inline-flex h-9 cursor-pointer items-center gap-2 border border-black/15 bg-white px-2"
        >
          <input type="checkbox" className="size-4 accent-black" checked={filter.issues} onChange={(event) => setFilter({ ...filter, issues: event.target.checked })} />
          Issues only ({issueById.size})
        </label>
        <span className="self-center px-1 text-black/60">{rows.length} shown</span>
        {can("create") && (
          <button type="button" className={`${moduleHeaderActionClassNames.secondary} ml-auto`} onClick={() => setEditing({ account: null, parent: null })}>
            <Plus aria-hidden className="size-4" /> Add account
          </button>
        )}
      </div>

      {treeQuery.error ? (
        <div className="mt-4">
          <SetupLoadError error={treeQuery.error} fallback="Could not load the Chart of Accounts." onRetry={() => void treeQuery.refetch()} />
        </div>
      ) : treeQuery.isPending ? (
        <p className="mt-4 text-sm text-black/70">Loading accounts...</p>
      ) : (
        <div data-spotlight-id="accounting-setup-step-table" className="mt-2 max-h-[60vh] overflow-auto">
          <table className="w-full min-w-[820px] table-fixed border-collapse text-left text-sm">
            <colgroup>
              <col style={{ width: "2rem" }} />
              <col style={{ width: "9rem" }} />
              <col />
              <col style={{ width: "7rem" }} />
              <col style={{ width: "6.5rem" }} />
              <col style={{ width: "28%" }} />
              <col style={{ width: "7.5rem" }} />
            </colgroup>
            <thead className="sticky top-0 z-[1] bg-offwhite text-xs uppercase tracking-wide text-black/60">
              <tr>
                <th className={cell}>
                  <span className="sr-only">Drag</span>
                </th>
                <th className={cell}>Code</th>
                <th className={cell}>Account Title</th>
                <th className={cell}>Type</th>
                <th className={cell}>Status</th>
                <th className={cell}>Issue</th>
                <th className={cell}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ account, depth }) => {
                const issue = issueById.get(account.id);
                // Only posting accounts move by drag; groups move with Edit or move, which checks their whole branch.
                const draggable = can("update") && account.isPostingAccount && !saving;
                return (
                  <tr
                    key={account.id}
                    draggable={draggable}
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = "move";
                      setDragging(account);
                    }}
                    onDragEnd={() => {
                      setDragging(null);
                      setDropTargetId(null);
                    }}
                    onDragOver={(event) => {
                      if (!canMove(account)) return;
                      event.preventDefault();
                      setDropTargetId(account.id);
                    }}
                    onDragLeave={() => setDropTargetId((current) => (current === account.id ? null : current))}
                    onDrop={(event) => {
                      event.preventDefault();
                      if (dragging && canMove(account)) void moveUnder(dragging, account);
                    }}
                    className={joinClasses(
                      issue && "bg-red-50",
                      account.status !== "Active" && "text-black/50",
                      dragging?.id === account.id && "opacity-50",
                      dropTargetId === account.id && "outline outline-2 -outline-offset-2 outline-sky-500 bg-sky-50",
                    )}
                  >
                    <td className={joinClasses(cell, "text-black/40", draggable && "cursor-grab")} title={draggable ? "Drag onto a group to move" : undefined}>
                      {draggable && <GripVertical aria-hidden className="size-4" />}
                    </td>
                    <td className={`${cell} font-mono text-xs`}>{account.accountNumber}</td>
                    <td className={joinClasses(cell, "truncate", !account.isPostingAccount && "font-semibold")} style={{ paddingLeft: `${0.5 + depth}rem` }} title={account.accountName}>
                      {account.accountName}
                    </td>
                    <td className={`${cell} text-xs`}>{account.accountType}</td>
                    <td className={`${cell} text-xs`}>{account.status}</td>
                    <td className={`${cell} text-xs text-red-700`}>{issue}</td>
                    <td className={cell}>
                      <div className="flex items-center gap-2">
                        {can("update") && (
                          <button type="button" aria-label={`Edit or move ${account.accountName}`} title="Edit or move" onClick={() => setEditing({ account, parent: null })}>
                            <Pencil aria-hidden className="size-4" />
                          </button>
                        )}
                        {can("create") && !account.isPostingAccount && (
                          <button type="button" aria-label={`Add an account under ${account.accountName}`} title="Add under" onClick={() => setEditing({ account: null, parent: account })}>
                            <Plus aria-hidden className="size-4" />
                          </button>
                        )}
                        {can("update") && (
                          <button type="button" aria-label={`${account.status === "Active" ? "Deactivate" : "Activate"} ${account.accountName}`} title={account.status === "Active" ? "Deactivate" : "Activate"} onClick={() => setPending({ kind: "status", account })}>
                            <Power aria-hidden className="size-4" />
                          </button>
                        )}
                        {/* Chart of Accounts delete needs COA:update; master files have no delete action. */}
                        {can("update") && (
                          <button type="button" className="text-red-700" aria-label={`Delete ${account.accountName}`} title="Delete" onClick={() => setPending({ kind: "delete", account })}>
                            <Trash2 aria-hidden className="size-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-2 py-6 text-center text-black/60">
                    {all.length === 0 ? "No accounts yet." : "No accounts match the search or filters."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <ChartOfAccountsDrawer
          account={editing.account}
          accounts={treeQuery.data ?? []}
          parentAccount={editing.parent}
          isOpen
          isSaving={saving}
          mode={editing.account ? "edit" : "add"}
          onClose={() => setEditing(null)}
          onSave={(values) => void save(values)}
        />
      )}
      <AppDialog
        isOpen={pending !== null}
        isPending={saving}
        tone={pending?.kind === "delete" ? "danger" : undefined}
        title={pending?.kind === "delete" ? "Delete this account?" : pending?.account.status === "Active" ? "Deactivate this account?" : "Activate this account?"}
        description={
          pending?.kind === "delete"
            ? `${pending.account.accountNumber} ${pending.account.accountName} is removed from the chart. An account that a Default Account, record or transaction uses is not deleted.`
            : "Modules stop offering an inactive account. A required Default Account cannot be deactivated."
        }
        confirmLabel={pending?.kind === "delete" ? "Delete" : pending?.account.status === "Active" ? "Deactivate" : "Activate"}
        onCancel={() => setPending(null)}
        onConfirm={() => void confirmPending()}
      />

      <AccountingSetupStepFooter wizard={wizard}>
        <button type="button" className={moduleHeaderActionClassNames.primary} onClick={() => wizard.moveToStep("defaultAccounts")}>
          Continue
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}
