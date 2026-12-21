import { ExcelWorkbookAcceptedFileExtensions } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { useMemo, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Lock, Plus, Sparkles, Trash2, Upload } from "lucide-react";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import {
  AccountingSetupCardClassName,
  RecordAccountTypes,
  RecordKindByGroup,
  StandardRecordGroupHints,
  DiscountAccountTypes,
  StandardRecordGroupLabels,
  UploadableRecordKinds,
  SetupRowStatus,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { useChartAccountQuickAdd } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartAccountQuickAdd";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import type {
  SetupMemoNewAccount,
  SetupRecordItem,
  SetupRecordKind,
  StandardRecordGroup,
} from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";
import type { AccountLevel, AccountType } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import { createSuggestedAccountFormValues } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsFormHelpers";
import { SaveChartAccount } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsApi";
import { ChartOfAccountsScope } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsQueryKeys";
import { validateSetupRecord } from "@gr8books/frontend/products/books/validations/accounting-setup/AccountingSetupValidation";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";
import { ChartOfAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsDrawer";
import { SetupHelp, SetupRecordUploadDialog } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupHelp";
import { SetupCellIssue } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupCellIssue";

/** Spreadsheet-like grid (decision 2026-12-16): borderless controls fill bordered cells, one compact height per row. */
const control =
  "h-8 w-full min-w-0 rounded-none border-0 bg-transparent px-2 text-sm focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-black/40 disabled:bg-black/5 disabled:text-black/60";
/** Toolbar controls keep their own width, so search, filter and actions share one line. */
const toolbarControl = "h-9 min-w-0 rounded-none border border-black/15 bg-white px-2 text-sm";
// Inline styles override the dropdown's own h-11 and border, so it fills its cell like the other h-8 controls.
const dropdownStyle = { height: "2rem", minHeight: "2rem", borderRadius: 0, border: 0, background: "transparent" };
const cell = "border border-black/10 p-0 align-top";
const headCell = "border border-black/10 bg-offwhite px-2 py-1.5 align-middle";

const SourceLabels: Record<SetupRecordItem["source"], string> = { suggested: "Suggested", file: "From your file", standard: "Default", added: "Added" };

type Filter = "all" | "attention" | "ticked" | "unticked" | SetupRecordItem["source"];
const FilterLabels: Record<Filter, string> = {
  all: "All rows",
  attention: "Needs attention",
  ticked: "Ticked",
  unticked: "Unticked",
  standard: "Default",
  suggested: "Suggested",
  file: "From your file",
  added: "Added",
};

/** The kind's own columns between Name and Source, with their widths; Name and the account take most of the row. */
const KindColumns: Record<SetupRecordKind, Array<{ label: string; width: string }>> = {
  disbursementTypes: [{ label: "Account", width: "48%" }],
  collectionTypes: [{ label: "Account", width: "48%" }],
  services: [{ label: "Revenue account", width: "48%" }],
  cashAdvanceTypes: [{ label: "Advance account", width: "48%" }],
  discounts: [
    { label: "Type", width: "8.5rem" },
    { label: "Value type", width: "9rem" },
    { label: "Value", width: "7rem" },
    { label: "Account", width: "30%" },
  ],
  creditDebitTypes: [
    { label: "Creates", width: "11.5rem" },
    { label: "Purpose", width: "24%" },
    { label: "Default account", width: "30%" },
  ],
  itemCategories: [],
};

/**
 * One record step, on both paths: a compact grid of the group's rows with one header row and one toolbar
 * (decision 2026-12-15). Rows are created at Finish; unticking keeps a row, removing deletes a draft row.
 */
export function RecordGroupStep({ wizard, group }: { wizard: AccountingSetupWizard; group: StandardRecordGroup }) {
  const kind = RecordKindByGroup[group];
  const ownSuggestions = wizard.usesOwnSuggestions(group);
  const rows = wizard.recordsOf(group);
  const { count, incomplete } = wizard.groupSummary(group);
  const canCreate = wizard.canCreate(kind);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [addingAccountFor, setAddingAccountFor] = useState<string | null>(null);
  const accountType = RecordAccountTypes[kind];
  // Discounts may use an existing account instead of the one the Discounts module creates (decision 2026-12-16).
  const hasAccount = kind in RecordAccountTypes || kind === "creditDebitTypes" || kind === "discounts";
  const accounts = useMemo(
    () => (hasAccount ? wizard.postingAccounts.filter((account) => !accountType || account.accountType === accountType) : []),
    [hasAccount, accountType, wizard.postingAccounts],
  );
  const loading = ownSuggestions ? wizard.recommendationsLoading : wizard.standardRecordGroupsLoading;
  const loadError = ownSuggestions ? null : wizard.standardRecordGroupsError;
  const errorsOf = (item: SetupRecordItem) => (wizard.postingAccountsLoaded ? validateSetupRecord(item, wizard.postingAccounts) : validateSetupRecord(item));

  const columns = KindColumns[kind];
  const visibleRows = rows.filter((item) => {
    const term = search.trim().toLowerCase();
    const accountTitle = wizard.postingAccounts.find((account) => account.accountId === item.accountId)?.accountTitle ?? item.accountTitle ?? "";
    if (term && !`${item.name} ${accountTitle}`.toLowerCase().includes(term)) return false;
    const selected = wizard.isRowSelected(item);
    if (filter === "attention") return (selected && Object.keys(errorsOf(item)).length > 0) || wizard.results[item.key]?.status === SetupRowStatus.Failed;
    if (filter === "ticked") return selected;
    if (filter === "unticked") return !selected;
    return filter === "all" || item.source === filter;
  });
  // Decision 2026-12-16: Default and Suggested rows are ticked in or out; Added and file rows are always in and are deleted instead.
  const isChoiceRow = (item: SetupRecordItem) => item.source !== "added" && item.source !== "file";
  const choiceRows = visibleRows.filter(isChoiceRow);
  const visibleKeys = choiceRows.map((item) => item.key);
  const showChoice = choiceRows.length > 0;
  const showActions = visibleRows.some((item) => !isChoiceRow(item) || Boolean(wizard.results[item.key]));
  const columnCount = columns.length + 2 + Number(showChoice) + Number(showActions);
  const selectedVisible = visibleRows.filter((item) => wizard.isRowSelected(item));
  const removable = selectedVisible.filter((item) => (item.source === "added" || item.source === "file") && wizard.results[item.key]?.status !== SetupRowStatus.Saved);

  const [addingName, setAddingName] = useState("");
  const quickAdd = useChartAccountQuickAdd({
    isReadonly: false,
    onSaved: async (accountId) => {
      const refreshed = await wizard.refetchPostingAccounts();
      const account = refreshed.data?.find((item) => item.accountId === accountId);
      if (!addingAccountFor || !account || (accountType && account.accountType !== accountType)) {
        toast.error("Account saved, but it cannot be used for this row.");
        return false;
      }
      wizard.updateRecord(addingAccountFor, { accountId });
      return true;
    },
  });

  const queryClient = useQueryClient();
  const [creatingCode, setCreatingCode] = useState<string | null>(null);
  async function createSuggestedAccount(newAccount: SetupMemoNewAccount) {
    setCreatingCode(newAccount.accountCode);
    try {
      const saved = await SaveChartAccount(
        createSuggestedAccountFormValues({
          ...newAccount,
          accountType: newAccount.accountType as AccountType,
          accountLevel: newAccount.accountLevel as AccountLevel,
        }),
      );
      await queryClient.invalidateQueries({ queryKey: ChartOfAccountsScope });
      await wizard.refetchPostingAccounts();
      rows
        .filter((row) => !row.accountId && row.newAccount?.accountCode === newAccount.accountCode)
        .forEach((row) => wizard.updateRecord(row.key, { accountId: saved.id }));
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, `Could not create ${newAccount.accountTitle}.`));
    } finally {
      setCreatingCode(null);
    }
  }

  const accountOptions = accounts.map((account) => ({ value: account.accountId, name: account.accountTitle, label: account.accountCode }));
  const accountTypeById = useMemo(() => new Map(accounts.map((account) => [account.accountId, account.accountType])), [accounts]);

  return (
    <div className={AccountingSetupCardClassName}>
      <div data-spotlight-id="accounting-setup-step-intro" className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-semibold">{StandardRecordGroupLabels[group]}</h2>
        <SetupHelp title={StandardRecordGroupLabels[group]}>
          {StandardRecordGroupHints[group]} {ownSuggestions ? "Rows are suggested from your chart; check each one." : ""} Nothing is saved until Finish.
        </SetupHelp>
        <span className="ml-auto rounded-none bg-black/5 px-3 py-1 text-xs font-semibold text-black/70">
          {count} of {rows.length} will be created{incomplete > 0 ? ` · ${incomplete} to complete` : ""}
        </span>
      </div>

      {!canCreate && (
        <p className="mt-3 flex items-center gap-2 border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <Lock aria-hidden className="size-4 shrink-0" />
          You do not have permission to add {StandardRecordGroupLabels[group]}. These rows are not created; ask your administrator for access.
        </p>
      )}
      {ownSuggestions && wizard.recommendationsError && (
        <p className="mt-3 border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Suggestions are not available right now. Add rows by hand or upload your own list.
        </p>
      )}

      {loadError ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-red-700">
          {getApiErrorMessage(loadError, "Could not load the default records.")}
          <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={wizard.retryStandardRecordGroups}>
            Try again
          </button>
        </div>
      ) : (
        <>
          {/* One toolbar for the whole list: search, filter, selection and list actions. */}
          <div data-spotlight-id="accounting-setup-step-actions" className="mt-4 flex flex-wrap items-center gap-2 border border-black/10 bg-offwhite/60 p-2 text-sm">
            <input
              type="search"
              aria-label={`Search ${StandardRecordGroupLabels[group]}`}
              placeholder="Search name or account"
              className={`${toolbarControl} w-full max-w-xs`}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select aria-label="Filter rows" className={toolbarControl} value={filter} onChange={(event) => setFilter(event.target.value as Filter)}>
              {(Object.keys(FilterLabels) as Filter[]).map((value) => (
                <option key={value} value={value}>
                  {FilterLabels[value]}
                </option>
              ))}
            </select>
            <span className="px-1 text-black/70">
              {selectedVisible.length} of {visibleRows.length} selected
            </span>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {removable.length > 0 && (
                <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => wizard.removeRecords(removable.map((item) => item.key))}>
                  <Trash2 aria-hidden className="size-4" /> Remove {removable.length} added
                </button>
              )}
              {canCreate && UploadableRecordKinds.includes(kind) && (
                <label className={`${moduleHeaderActionClassNames.secondary} cursor-pointer`}>
                  <Upload aria-hidden className="size-4" />
                  {wizard.busy === "records" ? "Reading your list..." : "Upload your list"}
                  <input
                    type="file"
                    accept={ExcelWorkbookAcceptedFileExtensions}
                    className="sr-only"
                    disabled={Boolean(wizard.busy)}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (file) void wizard.uploadRecordList(file, kind);
                    }}
                  />
                </label>
              )}
              {canCreate && (
                <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => wizard.addRecord(group)}>
                  <Plus aria-hidden className="size-4" /> Add
                </button>
              )}
            </div>
          </div>

          {loading && rows.length === 0 ? (
            <p className="mt-4 text-sm text-black/70">{ownSuggestions ? "Getting suggestions from your chart..." : "Loading default records..."}</p>
          ) : (
            <div data-spotlight-id="accounting-setup-step-table" className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[760px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  {showChoice && <col style={{ width: "2.75rem" }} />}
                  <col style={{ width: columns.length > 1 ? "22%" : "34%" }} />
                  {columns.map((column) => (
                    <col key={column.label} style={{ width: column.width }} />
                  ))}
                  <col style={{ width: "8.5rem" }} />
                  {showActions && <col style={{ width: "7.5rem" }} />}
                </colgroup>
                <thead className="text-xs uppercase tracking-wide text-black/60">
                  <tr>
                    {showChoice && (
                      <th className={`${headCell} text-center`}>
                        <input
                          type="checkbox"
                          className="size-4 accent-black"
                          aria-label={`Select all shown default and suggested ${StandardRecordGroupLabels[group]}`}
                          disabled={!canCreate}
                          checked={choiceRows.every((item) => wizard.isRowSelected(item))}
                          onChange={(event) => wizard.selectRecords(visibleKeys, event.target.checked)}
                        />
                      </th>
                    )}
                    <th className={headCell}>Name</th>
                    {columns.map((column) => (
                      <th key={column.label} className={headCell}>
                        {column.label}
                      </th>
                    ))}
                    <th className={headCell}>Source</th>
                    {showActions && <th className={headCell}>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.length === 0 ? (
                    <tr>
                      <td colSpan={columnCount} className="border border-black/10 px-2 py-6 text-center text-black/60">
                        {rows.length === 0 ? "No rows yet. Add one, upload your own list, or skip this step." : "No rows match the search or filter."}
                      </td>
                    </tr>
                  ) : (
                    visibleRows.map((item) => (
                      <RecordRow
                        key={item.key}
                        wizard={wizard}
                        item={item}
                        canCreate={canCreate}
                        showChoice={showChoice}
                        showActions={showActions}
                        errors={errorsOf(item)}
                        accountOptions={accountOptions}
                        accountTypeById={accountTypeById}
                        creatingCode={creatingCode}
                        onCreateSuggestedAccount={quickAdd.canAdd ? (newAccount) => void createSuggestedAccount(newAccount) : undefined}
                        onAddAccount={
                          quickAdd.canAdd
                            ? (searchText: string) => {
                                setAddingAccountFor(item.key);
                                setAddingName(searchText);
                                quickAdd.openDialog();
                              }
                            : undefined
                        }
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {quickAdd.isDialogOpen && (
        <ChartOfAccountsDrawer
          account={null}
          accounts={quickAdd.accountTree}
          postingAccountType={(accountType ?? undefined) as AccountType | undefined}
          prefill={addingName ? { accountName: addingName } : undefined}
          requireUniqueTitle
          isOpen
          isSaving={quickAdd.isSaving}
          mode="add"
          onClose={quickAdd.closeDialog}
          onSave={(values) => void quickAdd.saveAccount(values)}
        />
      )}
      <SetupRecordUploadDialog wizard={wizard} />

      <AccountingSetupStepFooter onBack={() => wizard.moveBy(-1)} onSkip={() => wizard.skipGroup(group)} skipLabel="Skip, add none">
        <button type="button" className={moduleHeaderActionClassNames.primary} onClick={() => wizard.moveBy(1)}>
          Continue
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}

type RecordRowProps = {
  wizard: AccountingSetupWizard;
  item: SetupRecordItem;
  canCreate: boolean;
  showChoice: boolean;
  showActions: boolean;
  errors: Record<string, string>;
  accountOptions: Array<{ value: string; name: string; label: string }>;
  accountTypeById: ReadonlyMap<string, string | undefined>;
  onAddAccount?: (searchText: string) => void;
  creatingCode: string | null;
  onCreateSuggestedAccount?: (newAccount: SetupMemoNewAccount) => void;
};

/**
 * A cell's control. A problem outlines the cell in red and shows its message in a tooltip on a small icon, so every row keeps one
 * compact height; the row itself is tinted (user decision 2026-12-16, replacing the message line under the cell).
 */
function Field({ error, children }: { error?: string; children: ReactNode }) {
  return (
    <div className={joinClasses("relative grid min-w-0", error && "outline outline-1 -outline-offset-1 outline-red-600")}>
      {children}
      {error && <SetupCellIssue message={error} />}
    </div>
  );
}

function RecordRow({
  wizard,
  item,
  canCreate,
  showChoice,
  showActions,
  errors,
  accountOptions,
  accountTypeById,
  onAddAccount,
  creatingCode,
  onCreateSuggestedAccount,
}: RecordRowProps) {
  const update = (change: Parameters<AccountingSetupWizard["updateRecord"]>[1]) => wizard.updateRecord(item.key, change);
  const result = wizard.results[item.key];
  const saved = result?.status === SetupRowStatus.Saved;
  const locked = saved || !canCreate;
  const selected = wizard.isRowSelected(item);
  const label = item.name.trim() || "this row";
  // Problems show only on ticked rows; an unticked row is not created.
  const shown = selected && !saved ? errors : {};
  // A discount offers only accounts of its group's type: revenue for sales discounts, expense for purchase discounts.
  const discountAccountType = item.kind === "discounts" ? DiscountAccountTypes[item.discountType ?? "SALES"] : null;
  const typedOptions = discountAccountType ? accountOptions.filter((option) => accountTypeById.get(option.value) === discountAccountType) : accountOptions;
  const options =
    item.accountId && !typedOptions.some((option) => option.value === item.accountId)
      ? [{ value: item.accountId, name: accountOptions.find((option) => option.value === item.accountId)?.name || "Account no longer available", label: "" }, ...typedOptions]
      : typedOptions;
  const accountDropdown = (aria: string, placeholder = "Choose an account") => (
    <Field error={shown.accountId}>
      <AppAdvancedDropdown
        className="w-full min-w-0"
        controlStyle={dropdownStyle}
        title={aria}
        ariaInvalid={Boolean(shown.accountId)}
        disabled={locked}
        readOnly={locked}
        options={options}
        value={item.accountId}
        placeholder={placeholder}
        searchPlaceholder="Search account code or title"
        emptyMessage="No matching accounts."
        addAction={onAddAccount && !locked ? { label: "Add Account Title", onClick: onAddAccount } : undefined}
        onChange={(next) => update({ accountId: typeof next === "string" ? next : "" })}
      />
      {item.newAccount && !item.accountId && !locked && onCreateSuggestedAccount && (
        <div className="flex flex-wrap items-center gap-2 border-t border-violet-200 bg-violet-50 px-2 py-1 text-xs text-violet-900">
          <span>
            Suggested new (AI): {item.newAccount.accountCode} {item.newAccount.accountTitle} under {item.newAccount.parentCode} {item.newAccount.parentTitle}.
          </span>
          <button
            type="button"
            className="font-semibold underline"
            disabled={creatingCode !== null}
            onClick={() => onCreateSuggestedAccount(item.newAccount!)}
          >
            {creatingCode === item.newAccount.accountCode ? "Creating..." : "Create"}
          </button>
        </div>
      )}
    </Field>
  );

  return (
    <tr
      className={joinClasses(
        !selected && "bg-black/[0.02] text-black/60",
        (result?.status === SetupRowStatus.Failed || Object.keys(shown).length > 0) && "bg-red-50",
      )}
    >
      {showChoice && (
        <td className={`${cell} text-center`}>
          {item.source !== "added" && item.source !== "file" && (
            <input
              type="checkbox"
              className="mt-2 size-4 accent-black"
              aria-label={`Create ${label}`}
              disabled={locked}
              checked={selected}
              onChange={(event) => update({ selected: event.target.checked })}
            />
          )}
        </td>
      )}
      <td className={cell}>
        <Field error={shown.name ?? (result?.status === SetupRowStatus.Failed ? result.message : undefined)}>
          <div className="flex min-w-0 items-center gap-1">
            <input aria-label={`Name of ${label}`} className={`${control} font-medium`} value={item.name} disabled={locked} placeholder="Name" onChange={(event) => update({ name: event.target.value })} />
            {(item.details || item.description) && item.kind !== "creditDebitTypes" && (
              <SetupHelp title={item.name}>{[item.details, item.description].filter(Boolean).join(". ")}</SetupHelp>
            )}
          </div>
        </Field>
      </td>
      <KindCells item={item} locked={locked} errors={shown} update={update} accountDropdown={accountDropdown} />
      <td className={cell}>
        <span
          className={joinClasses(
            "m-1 inline-flex h-6 items-center gap-1 rounded-none px-2 text-xs font-medium",
            item.source === "suggested" ? "bg-violet-50 text-violet-800" : "bg-black/5 text-black/70",
          )}
        >
          {item.source === "suggested" && <Sparkles aria-hidden className="size-3" />}
          {SourceLabels[item.source]}
          {item.accountSource === "suggested" && !saved && (
            <ModuleTooltip title="Account suggested" description="AI or your Default Accounts chose this account. Check it before Finish.">
              <Sparkles aria-label="Account suggested" className="size-3 text-violet-700" />
            </ModuleTooltip>
          )}
        </span>
      </td>
      {showActions && (
        <td className={cell}>
          <RowActions wizard={wizard} item={item} canCreate={canCreate} />
        </td>
      )}
    </tr>
  );
}

/** Saved, failed or skipped state from the last Finish, and Remove for draft rows. */
function RowActions({ wizard, item, canCreate }: { wizard: AccountingSetupWizard; item: SetupRecordItem; canCreate: boolean }) {
  const result = wizard.results[item.key];
  const skipped = wizard.skipKeys.includes(item.key);
  if (!canCreate) {
    return (
      <ModuleTooltip title="No permission" description="You cannot create this kind of record.">
        <span className="m-2 inline-flex items-center gap-1 text-xs text-black/50">
          <Lock aria-hidden className="size-3.5" /> Locked
        </span>
      </ModuleTooltip>
    );
  }
  if (result?.status === SetupRowStatus.Saved) return <span className="m-1 inline-flex h-6 items-center bg-emerald-50 px-2 text-xs font-semibold text-emerald-800">Saved</span>;
  // Default and Suggested rows have no action before Finish: they are left out by unticking, never removed.
  if (result?.status !== SetupRowStatus.Failed && item.source !== "added" && item.source !== "file") {
    return null;
  }
  return (
    <div className="flex min-h-8 flex-wrap items-center gap-2 px-2 text-xs">
      {result?.status === SetupRowStatus.Failed && (
        <button type="button" className="font-medium underline" onClick={() => wizard.toggleSkip(item.key, !skipped)}>
          {skipped ? "Undo skip" : "Skip"}
        </button>
      )}
      {(item.source === "added" || item.source === "file") && (
        <button type="button" className="inline-flex items-center gap-1 text-red-700 underline" aria-label={`Remove ${item.name || "this row"}`} onClick={() => wizard.removeRecords([item.key])}>
          <Trash2 aria-hidden className="size-3.5" /> Remove
        </button>
      )}
    </div>
  );
}

type KindCellsProps = {
  item: SetupRecordItem;
  locked: boolean;
  errors: Record<string, string>;
  update: (change: Parameters<AccountingSetupWizard["updateRecord"]>[1]) => void;
  accountDropdown: (aria: string, placeholder?: string) => ReactNode;
};

/** The kind's own cells: an account to pick, a discount's value, or a memo type's kind, purpose and default account. */
function KindCells({ item, locked, errors, update, accountDropdown }: KindCellsProps) {
  const label = item.name.trim() || "this row";
  if (item.kind in RecordAccountTypes) return <td className={cell}>{accountDropdown(`Account for ${label}`)}</td>;

  if (item.kind === "discounts") {
    const accountTitle = `${item.discountType === "PURCHASES" ? "Purchase" : "Sales"} Discount - ${item.name.trim()}`;
    return (
      <>
        <td className={cell}>
          <Field error={errors.discountType}>
            <select aria-label={`Type of ${label}`} className={control} disabled={locked} value={item.discountType ?? "SALES"} onChange={(event) => update({ discountType: event.target.value as "SALES" | "PURCHASES" })}>
              <option value="SALES">Sales</option>
              <option value="PURCHASES">Purchase</option>
            </select>
          </Field>
        </td>
        <td className={cell}>
          <Field error={errors.valueType}>
            <select aria-label={`Value type of ${label}`} className={control} disabled={locked} value={item.valueType ?? "PERCENTAGE"} onChange={(event) => update({ valueType: event.target.value as "PERCENTAGE" | "FIXED" })}>
              <option value="PERCENTAGE">Percent</option>
              <option value="FIXED">Fixed amount</option>
            </select>
          </Field>
        </td>
        <td className={cell}>
          <Field error={errors.value}>
            <input
              type="number"
              min={0}
              step="any"
              aria-label={`Value of ${label}${item.valueType === "PERCENTAGE" ? " in percent" : ""}`}
              className={control}
              disabled={locked}
              value={item.value ?? ""}
              onChange={(event) => update({ value: event.target.value === "" ? undefined : Number(event.target.value) })}
            />
          </Field>
        </td>
        {/* Empty: the Discounts module creates the account named after the discount; the placeholder says which. */}
        <td className={cell}>{accountDropdown(`Account for ${label}`, item.name.trim() ? `New: ${accountTitle}` : "New account named after the discount")}</td>
      </>
    );
  }

  if (item.kind === "creditDebitTypes") {
    const memoKind = String(item.memoKind ?? "CREDIT").toUpperCase();
    return (
      <>
        <td className={cell}>
          <Field error={errors.memoKind}>
            <select aria-label={`Memo kind of ${label}`} className={control} disabled={locked} value={memoKind} onChange={(event) => update({ memoKind: event.target.value as "CREDIT" | "DEBIT" })}>
              <option value="CREDIT">Credit Memo Type</option>
              <option value="DEBIT">Debit Memo Type</option>
            </select>
          </Field>
        </td>
        <td className={cell}>
          <Field error={errors.description}>
            <input aria-label={`Purpose of ${label}`} className={control} disabled={locked} value={item.description ?? ""} placeholder="What it is used for" onChange={(event) => update({ description: event.target.value })} />
          </Field>
        </td>
        <td className={cell}>{accountDropdown(`Default account for ${label}`)}</td>
      </>
    );
  }

  return null;
}
