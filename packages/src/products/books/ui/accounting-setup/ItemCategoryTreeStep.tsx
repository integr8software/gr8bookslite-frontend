import { ExcelWorkbookAcceptedFileExtensions } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { useState } from "react";
import { ChevronDown, ChevronRight, Lock, Plus, Sparkles, Trash2, Upload } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { formatCount, joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import toast from "react-hot-toast";
import { useChartAccountQuickAdd } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartAccountQuickAdd";
import { ChartOfAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsDrawer";
import type { AccountType } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import { AccountingSetupCardClassName, ItemCategoryAccountRoles, StandardRecordGroupHints, SetupRowStatus } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { categoryNewAccounts, countCategoryNodes } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupTreeData";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { useItemCategoryAccountsPreview } from "@gr8books/frontend/products/books/hooks/accounting-setup/useItemCategoryAccountsPreview";
import type { ItemCategoryAccountsPreview, SetupItemCategoryNode } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";
import { SetupHelp } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupHelp";

const control = "h-8 w-full min-w-0 rounded-none border border-black/15 bg-white px-2 text-sm disabled:bg-black/5";
// Inline styles override the dropdown's own h-11 and border, so it fills its grid cell.
const dropdownStyle = { height: "2rem", minHeight: "2rem", borderRadius: 0, border: 0, background: "transparent" };

/**
 * Item Categories as an expandable tree (decision 2026-12-15). Standard starts from the default list; own starts from suggestions on
 * its chart. A top-level category shows the accounts it uses or creates; its sub-categories inherit them.
 */
export function ItemCategoryTreeStep({ wizard }: { wizard: AccountingSetupWizard }) {
  const tree = wizard.categoryTree;
  const canCreate = wizard.canCreate("itemCategories");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const selectedRoots = wizard.selectedCategoryRoots;
  const accounts = useItemCategoryAccountsPreview(selectedRoots.map((node) => node.name));
  const term = search.trim().toLowerCase();
  const matches = (node: SetupItemCategoryNode): boolean => !term || node.name.toLowerCase().includes(term) || node.children.some(matches);
  const visibleRoots = tree.filter(matches);
  const needsApproval = selectedRoots.filter((node) => categoryNewAccounts(accounts.previewOf(node.name), wizard.categoryAccounts[node.key]).length > 0);
  const unapproved = needsApproval.filter((node) => !wizard.approvedCategoryKeys.includes(node.key));
  const total = selectedRoots.reduce((sum, node) => sum + countCategoryNodes(node), 0);
  const toggle = (key: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const suggestions = wizard.categorySuggestions;

  return (
    <div className={AccountingSetupCardClassName}>
      <div data-spotlight-id="accounting-setup-step-intro" className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-semibold">Item Categories</h2>
        <SetupHelp title="Item Categories">
          {StandardRecordGroupHints.ITEM_CATEGORIES} New accounts are created at Finish only when you approve them. Nothing is saved until Finish.
        </SetupHelp>
        <span className="ml-auto bg-black/5 px-3 py-1 text-xs font-semibold text-black/70">
          {selectedRoots.length} of {tree.length} top-level · {total} categor{total === 1 ? "y" : "ies"} in all
        </span>
      </div>

      {!canCreate && (
        <p className="mt-3 flex items-center gap-2 border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <Lock aria-hidden className="size-4 shrink-0" /> You do not have permission to add Item Categories. They are not created; ask your administrator.
        </p>
      )}
      {wizard.showOwnSteps && (
        <p className="mt-3 text-sm text-black/70">
          {suggestions.loading
            ? "Suggesting categories from your chart's account titles..."
            : suggestions.error
              ? "Suggestions are not available right now. Add categories by hand or upload your list."
              : tree.length === 0
                ? "Your chart's accounts do not name product lines, so no categories were suggested. Add them by hand or upload your list."
                : "Suggested from your chart's account titles; each one shows the titles it comes from. Check them before Finish."}
          {suggestions.error && (
            <button type="button" className="ml-2 underline" onClick={wizard.retryCategorySuggestions}>
              Try again
            </button>
          )}
        </p>
      )}

      <div data-spotlight-id="accounting-setup-step-actions" className="mt-4 flex flex-wrap items-center gap-2 border border-black/10 bg-offwhite/60 p-2 text-sm">
        <input type="search" aria-label="Search item categories" placeholder="Search categories" className={`${control} max-w-xs`} value={search} onChange={(event) => setSearch(event.target.value)} />
        <button type="button" className="underline disabled:opacity-50" disabled={!canCreate} onClick={() => tree.forEach((node) => wizard.toggleCategoryRoot(node.key, true))}>
          Select all
        </button>
        <button type="button" className="underline disabled:opacity-50" disabled={!canCreate} onClick={() => tree.forEach((node) => wizard.toggleCategoryRoot(node.key, false))}>
          Clear
        </button>
        <button type="button" className="underline" onClick={() => setExpanded(new Set(tree.map((node) => node.key)))}>
          Expand all
        </button>
        <button type="button" className="underline" onClick={() => setExpanded(new Set())}>
          Collapse all
        </button>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {unapproved.length > 0 && (
            <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => wizard.approveCategoryAccounts(unapproved.map((node) => node.key), true)}>
              Approve new accounts for {formatCount(unapproved.length, "category")}
            </button>
          )}
          {canCreate && wizard.showOwnSteps && (
            <label className={`${moduleHeaderActionClassNames.secondary} cursor-pointer`}>
              <Upload aria-hidden className="size-4" />
              {wizard.busy === "categories" ? "Reading your list..." : "Upload your list"}
              <input
                type="file"
                accept={ExcelWorkbookAcceptedFileExtensions}
                className="sr-only"
                disabled={Boolean(wizard.busy)}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) void wizard.uploadCategoryList(file);
                }}
              />
            </label>
          )}
          {canCreate && (
            <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => wizard.addCategory(null)}>
              <Plus aria-hidden className="size-4" /> Add category
            </button>
          )}
        </div>
      </div>
      {accounts.error && (
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-red-700">
          {getApiErrorMessage(accounts.error, "Could not check the category accounts.")}
          <button type="button" className="underline" onClick={accounts.retry}>
            Try again
          </button>
        </p>
      )}

      <ul data-spotlight-id="accounting-setup-step-table" className="mt-2 divide-y divide-black/10 border-y border-black/10" aria-label="Item category tree">
        {visibleRoots.length === 0 && <li className="px-2 py-6 text-center text-sm text-black/60">{tree.length === 0 ? "No categories yet." : "No categories match the search."}</li>}
        {visibleRoots.map((node) => (
          <RootRow
            key={node.key}
            wizard={wizard}
            node={node}
            canCreate={canCreate}
            open={expanded.has(node.key) || Boolean(term)}
            onToggle={() => toggle(node.key)}
            preview={accounts.previewOf(node.name)}
            previewLoading={accounts.loading}
          />
        ))}
      </ul>

      <AccountingSetupStepFooter
        onBack={() => wizard.moveBy(-1)}
        onSkip={() => {
          tree.forEach((node) => wizard.toggleCategoryRoot(node.key, false));
          wizard.moveBy(1);
        }}
        skipLabel="Skip, add none"
      >
        <button type="button" className={moduleHeaderActionClassNames.primary} onClick={() => wizard.moveBy(1)}>
          Continue
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}

type RootRowProps = {
  wizard: AccountingSetupWizard;
  node: SetupItemCategoryNode;
  canCreate: boolean;
  open: boolean;
  onToggle: () => void;
  preview: ItemCategoryAccountsPreview | undefined;
  previewLoading: boolean;
};

function RootRow({ wizard, node, canCreate, open, onToggle, preview, previewLoading }: RootRowProps) {
  const result = wizard.results[node.key];
  const saved = result?.status === SetupRowStatus.Saved;
  const selected = canCreate && !wizard.excludedCategoryKeys.includes(node.key);
  const locked = saved || !canCreate;
  const picks = wizard.categoryAccounts[node.key];
  const newAccounts = categoryNewAccounts(preview, picks);
  const approved = wizard.approvedCategoryKeys.includes(node.key);
  const count = countCategoryNodes(node);
  const label = node.name.trim() || "this category";

  return (
    <li className={joinClasses("py-2", !selected && "bg-black/[0.02] text-black/60", result?.status === SetupRowStatus.Failed && "bg-red-50")}>
      <div className="grid grid-cols-[2.75rem_2rem_minmax(0,1fr)_auto] items-start gap-x-2 px-2">
        <input
          type="checkbox"
          className="mt-2.5 size-4 accent-black"
          aria-label={`Create ${label} and its sub-categories`}
          disabled={locked}
          checked={selected}
          onChange={(event) => wizard.toggleCategoryRoot(node.key, event.target.checked)}
        />
        <button type="button" className="mt-1.5 inline-flex size-7 items-center justify-center" aria-expanded={open} aria-label={`${open ? "Collapse" : "Expand"} ${label}`} onClick={onToggle}>
          {open ? <ChevronDown aria-hidden className="size-4" /> : <ChevronRight aria-hidden className="size-4" />}
        </button>
        <div className="grid min-w-0 gap-1">
          <NameInput wizard={wizard} node={node} locked={locked} />
          <p className="text-xs text-black/60">
            {count} categor{count === 1 ? "y" : "ies"} with this one
            {node.source === "suggested" && (
              <span className="ml-2 inline-flex items-center gap-1 text-violet-800">
                <Sparkles aria-hidden className="size-3" /> Suggested
              </span>
            )}
          </p>
          {node.basedOn && node.basedOn.length > 0 && <p className="text-xs text-black/60">Based on: {node.basedOn.join(", ")}</p>}
          {result?.status === SetupRowStatus.Failed && <p className="text-xs text-red-700">{result.message}</p>}
          {selected && !saved && (
            <div className="grid gap-1 text-xs">
              {preview?.message ? (
                <span className="text-red-700">{preview.message}</span>
              ) : previewLoading && !preview ? (
                <span className="text-black/60">Checking accounts...</span>
              ) : (
                <CategoryAccountsGrid wizard={wizard} node={node} preview={preview} locked={locked} />
              )}
              {newAccounts.length > 0 && (
                <label className="flex items-center gap-2 font-medium">
                  <input type="checkbox" className="size-4 accent-black" checked={approved} onChange={(event) => wizard.approveCategoryAccounts([node.key], event.target.checked)} />
                  Create {formatCount(newAccounts.length, "new account")} at Finish: {newAccounts.join(", ")}
                </label>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 pt-2 text-xs">
          {saved ? (
            <span className="bg-emerald-50 px-2 py-1 font-semibold text-emerald-800">Saved</span>
          ) : (
            canCreate && (
              <>
                <button type="button" className="underline" aria-label={`Add a sub-category to ${label}`} onClick={() => wizard.addCategory(node.key)}>
                  <Plus aria-hidden className="inline size-3.5" /> Sub
                </button>
                <button type="button" className="text-red-700 underline" aria-label={`Remove ${label}`} onClick={() => wizard.removeCategory(node.key)}>
                  <Trash2 aria-hidden className="inline size-3.5" /> Remove
                </button>
              </>
            )
          )}
        </div>
      </div>
      {open && node.children.length > 0 && (
        <ul className="mt-1 divide-y divide-black/5" aria-label={`Sub-categories of ${label}`}>
          {node.children.map((child) => (
            <ChildRow key={child.key} wizard={wizard} node={child} depth={1} rootName={node.name} locked={locked} />
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * The four accounts a top-level category posts to (decision 2026-12-16): each can be an existing account of its type, picked here.
 * Empty shows, in gray, the account Finish creates; an account found by title starts selected.
 */
function CategoryAccountsGrid({ wizard, node, preview, locked }: { wizard: AccountingSetupWizard; node: SetupItemCategoryNode; preview: ItemCategoryAccountsPreview | undefined; locked: boolean }) {
  const picks = wizard.categoryAccounts[node.key] ?? {};
  // Add Account Title in every account list (decision 2026-12-16), with Chart of Accounts create permission.
  const [adding, setAdding] = useState<{ field: (typeof ItemCategoryAccountRoles)[number]["field"]; accountType: string; name: string } | null>(null);
  const quickAdd = useChartAccountQuickAdd({
    isReadonly: locked,
    onSaved: async (accountId) => {
      const refreshed = await wizard.refetchPostingAccounts();
      const account = refreshed.data?.find((item) => item.accountId === accountId);
      if (!adding || !account || account.accountType !== adding.accountType) {
        toast.error("Account saved, but it cannot be used for this category.");
        return false;
      }
      wizard.pickCategoryAccount(node.key, adding.field, accountId);
      return true;
    },
  });
  return (
    <div className="grid border-l border-t border-black/10 sm:grid-cols-2 xl:grid-cols-4">
      {ItemCategoryAccountRoles.map((role) => {
        const found = preview?.accounts.find((account) => account.label === role.label);
        const options = wizard.postingAccounts
          .filter((account) => account.accountType === role.accountType)
          .map((account) => ({ value: account.accountId, name: account.accountTitle, label: account.accountCode }));
        const newTitle = found?.accountTitle ?? `${role.label} - ${node.name.trim()}`;
        return (
          <label key={role.field} className="grid min-w-0 border-b border-r border-black/10">
            <span className="px-2 pt-1 text-[11px] font-semibold uppercase tracking-wide text-black/60">
              {role.label}
              {found?.groupTitle && !picks[role.field] ? <span className="font-normal normal-case"> · under {found.groupTitle}</span> : null}
            </span>
            <AppAdvancedDropdown
              className="w-full min-w-0"
              controlStyle={dropdownStyle}
              title={`${role.label} account of ${node.name.trim() || "this category"}`}
              disabled={locked}
              readOnly={locked}
              options={options}
              value={picks[role.field] ?? found?.accountId ?? ""}
              placeholder={`New: ${newTitle}`}
              searchPlaceholder="Search account code or title"
              emptyMessage="No matching accounts."
              addAction={
                quickAdd.canAdd && !locked
                  ? {
                      label: "Add Account Title",
                      onClick: (searchText) => {
                        setAdding({ field: role.field, accountType: role.accountType, name: searchText || newTitle });
                        quickAdd.openDialog();
                      },
                    }
                  : undefined
              }
              onChange={(next) => wizard.pickCategoryAccount(node.key, role.field, typeof next === "string" ? next : "")}
            />
          </label>
        );
      })}
      {quickAdd.isDialogOpen && adding && (
        <ChartOfAccountsDrawer
          account={null}
          accounts={quickAdd.accountTree}
          postingAccountType={adding.accountType as AccountType}
          prefill={{ accountName: adding.name }}
          requireUniqueTitle
          isOpen
          isSaving={quickAdd.isSaving}
          mode="add"
          onClose={quickAdd.closeDialog}
          onSave={(values) => void quickAdd.saveAccount(values)}
        />
      )}
    </div>
  );
}

function ChildRow({ wizard, node, depth, rootName, locked }: { wizard: AccountingSetupWizard; node: SetupItemCategoryNode; depth: number; rootName: string; locked: boolean }) {
  const label = node.name.trim() || "this sub-category";
  return (
    <li className="py-1.5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 pr-2" style={{ paddingLeft: `${4.75 + depth * 1.5}rem` }}>
        <div className="grid min-w-0 gap-0.5">
          <NameInput wizard={wizard} node={node} locked={locked} />
          <span className="text-xs text-black/50">
            Uses the accounts of {rootName.trim() || "its top-level category"}
            {node.children.length > 0 ? ` · ${countCategoryNodes(node) - 1} below it` : ""}
          </span>
        </div>
        {!locked && (
          <div className="flex items-center gap-2 pt-2 text-xs">
            <button type="button" className="underline" aria-label={`Add a sub-category to ${label}`} onClick={() => wizard.addCategory(node.key)}>
              <Plus aria-hidden className="inline size-3.5" /> Sub
            </button>
            <button type="button" className="text-red-700 underline" aria-label={`Remove ${label}`} onClick={() => wizard.removeCategory(node.key)}>
              <Trash2 aria-hidden className="inline size-3.5" /> Remove
            </button>
          </div>
        )}
      </div>
      {node.children.length > 0 && (
        <ul className="mt-1 divide-y divide-black/5">
          {node.children.map((child) => (
            <ChildRow key={child.key} wizard={wizard} node={child} depth={depth + 1} rootName={rootName} locked={locked} />
          ))}
        </ul>
      )}
    </li>
  );
}

function NameInput({ wizard, node, locked }: { wizard: AccountingSetupWizard; node: SetupItemCategoryNode; locked: boolean }) {
  const error = wizard.categoryErrors[node.key];
  return (
    <>
      <input
        aria-label={`Category name${node.name ? ` ${node.name}` : ""}`}
        aria-invalid={Boolean(error)}
        className={`${control} max-w-md font-medium`}
        value={node.name}
        disabled={locked}
        placeholder="Category name"
        onChange={(event) => wizard.renameCategory(node.key, event.target.value)}
      />
      {error && <span className="text-xs text-red-700">{error}</span>}
    </>
  );
}
