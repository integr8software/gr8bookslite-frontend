import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Plus, Trash2 } from "lucide-react";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import { useBankAccountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { AccountingSetupStepCardClassName } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import {
  BankAccountsAccountTypeOptions,
  BankImportTemplateHeaders,
} from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import {
  isSetupBankRowIncluded,
  suggestBankName,
  suggestSeriesDigits,
  toBankImportRowsFromSetup,
} from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupTreeData";
import { toBankImportRows } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupWorkbookData";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { FetchChartAccountsTree } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsApi";
import { ChartOfAccountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsQueryKeys";
import type { SetupBankRow } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";
import type { ChartAccount } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import { validateSetupBankRow } from "@gr8books/frontend/products/books/validations/accounting-setup/AccountingSetupValidation";
import { BankAccountsImportDialog } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsImportDialog";
import { useChartAccountQuickAdd } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartAccountQuickAdd";
import { ChartOfAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsDrawer";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";
import { SetupHelp } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupHelp";
import { SetupCellIssue } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupCellIssue";

/** Spreadsheet-like grid (decision 2026-12-16): borderless controls fill bordered cells, one compact height per row. */
const control =
  "h-8 w-full min-w-0 rounded-none border-0 bg-transparent px-2 text-sm focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-black/40 disabled:bg-black/5";
const cell = "border border-black/10 p-0 align-top";
const headCell = "border border-black/10 bg-offwhite px-2 py-1.5 align-middle";
// Inline styles override the dropdown's own h-11 and border, so it fills its cell like the other h-8 controls.
const dropdownStyle = { height: "2rem", minHeight: "2rem", borderRadius: 0, border: 0, background: "transparent" };

/** Posting accounts under the group account, at any depth. */
function postingDescendants(accounts: readonly ChartAccount[], groupId: string | null): Set<string> {
  const ids = new Set<string>();
  const collect = (nodes: readonly ChartAccount[], inside: boolean) =>
    nodes.forEach((node) => {
      const within = inside || node.id === groupId;
      if (within && node.isPostingAccount && node.status === "Active") ids.add(node.id);
      collect(node.children ?? [], within);
    });
  if (groupId) collect(accounts, false);
  return ids;
}

/**
 * Bank Accounts (decision 2026-12-15): rows list the accounts of the Cash in Bank Group first, with a bank name suggested from each
 * title; any active posting account may be chosen, and one account may hold several banks. An account number is never invented:
 * a row without one is marked and never saved. Saving goes through the Bank Accounts import, which checks currency and the rest.
 */
export function BankAccountsStep({ wizard }: { wizard: AccountingSetupWizard }) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const { banks, addBanks } = useBankAccountsStore();
  const { baseCurrencyCode, currencyOptions } = useTransactionCurrency();
  const [dialogRows, setDialogRows] = useState<string[][] | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [savingKeys, setSavingKeys] = useState<string[]>([]);
  const treeQuery = useQuery({ queryKey: ChartOfAccountsQueryKeys.tree(companyId), queryFn: FetchChartAccountsTree });
  const groupIds = useMemo(
    () => postingDescendants(treeQuery.data ?? [], wizard.cashInBankGroupId),
    [treeQuery.data, wizard.cashInBankGroupId],
  );
  const accounts = wizard.postingAccounts;
  const codeById = useMemo(() => new Map(accounts.map((account) => [account.accountId, account.accountCode])), [accounts]);
  // Bank Accounts create permission; the Bank Accounts module checks it again when it saves.
  const canCreate = wizard.canCreateModule("BM");
  const bankSheet = wizard.workbookSheet("BANK_ACCOUNTS");

  // The group's accounts are offered first; other posting accounts follow, marked as outside the group.
  const options = useMemo(
    () =>
      [...accounts]
        .sort((a, b) => Number(groupIds.has(b.accountId)) - Number(groupIds.has(a.accountId)) || a.accountCode.localeCompare(b.accountCode))
        .map((account) => ({
          value: account.accountId,
          name: account.accountTitle,
          label: account.accountCode,
          description: !treeQuery.data || groupIds.has(account.accountId) ? undefined : "Outside the Cash in Bank Group",
        })),
    [accounts, groupIds, treeQuery.data],
  );

  // Suggestions: each group account not listed yet. Editing one adds it to the rows.
  const listedAccountIds = new Set(wizard.bankRows.map((row) => row.accountId));
  // Cash on Hand, Petty Cash and Revolving Fund accounts are not banks, even inside the Cash in Bank Group (QA 2026-12-16).
  const suggestions: SetupBankRow[] = accounts
    .filter(
      (account) =>
        groupIds.has(account.accountId) &&
        !listedAccountIds.has(account.accountId) &&
        !wizard.cashFundAccountIds.has(account.accountId) &&
        // Also when those roles are still empty: their usual titles are never banks.
        !/petty cash|cash on hand|revolving fund/i.test(account.accountTitle),
    )
    .map((account) => ({
      key: `bank-suggested:${account.accountId}`,
      accountId: account.accountId,
      bankName: suggestBankName(account.accountTitle),
      branch: "",
      accountNumber: "",
      accountName: "",
      accountType: "",
      seriesStart: "",
      seriesEnd: "",
      seriesDigits: "",
      currencyCode: baseCurrencyCode,
      selected: false,
      source: "suggested",
    }));
  const rows = [...wizard.bankRows, ...suggestions];
  // Decision 2026-12-16: only suggested rows have a tick box; file and added rows are always in until removed.
  const ready = wizard.bankRows.filter(
    (row) => isSetupBankRowIncluded(row) && !row.saved && Object.keys(validateSetupBankRow(row)).length === 0,
  );
  const withoutNumber = wizard.bankRows.filter((row) => isSetupBankRowIncluded(row) && !row.saved && !row.accountNumber.trim()).length;

  // Editing a field of an unsaved row ticks it (decision 2026-12-16); a change to the checkbox itself still wins.
  const upsert = (row: SetupBankRow, change: Partial<SetupBankRow>) => {
    const next = { ...(row.saved || "selected" in change ? {} : { selected: true }), ...change };
    wizard.setBankRows((current) =>
      current.some((item) => item.key === row.key)
        ? current.map((item) => (item.key === row.key ? { ...item, ...next } : item))
        : [...current, { ...row, ...next }],
    );
  };
  // Add Account Title from a row's account list (QA 2026-12-16): a file code that is not in the chart can be created here.
  const [addingFor, setAddingFor] = useState<SetupBankRow | null>(null);
  const quickAdd = useChartAccountQuickAdd({
    isReadonly: false,
    onSaved: async (accountId) => {
      const refreshed = await wizard.refetchPostingAccounts();
      if (!addingFor || !refreshed.data?.some((item) => item.accountId === accountId)) {
        toast.error("Account saved, but it cannot be used for this bank.");
        return false;
      }
      upsert(addingFor, { accountId });
      void treeQuery.refetch();
      return true;
    },
  });
  const choiceRows = rows.filter((row) => row.source === "suggested" && !row.saved);
  const showChoice = choiceRows.length > 0;
  const showActions = rows.some((row) => row.source !== "suggested" && !row.saved);
  const columnCount = 10 + Number(showChoice) + Number(showActions);
  const allTicked = choiceRows.length > 0 && choiceRows.every((row) => row.selected);
  /** Header checkbox: ticks or unticks the suggested rows (listed or not yet listed). */
  const tickAll = (selected: boolean) =>
    wizard.setBankRows((current) => [
      ...current.map((row) => (row.saved || row.source !== "suggested" ? row : { ...row, selected })),
      ...(selected ? suggestions.map((row) => ({ ...row, selected: true })) : []),
    ]);
  const addRow = () =>
    wizard.setBankRows((current) => [
      ...current,
      {
        key: `bank-added:${Date.now()}`,
        accountId: "",
        bankName: "",
        branch: "",
        accountNumber: "",
        accountName: "",
        accountType: "",
        seriesStart: "",
        seriesEnd: "",
        seriesDigits: "",
        currencyCode: baseCurrencyCode,
        selected: true,
        source: "added",
      },
    ]);

  /** Workbook rows matched to the chart by account code, then by a unique title that names the bank. Numbers come only from the file. */
  function addWorkbookRows() {
    if (!bankSheet) return;
    const [header, ...data] = toBankImportRows(bankSheet.sheet, bankSheet.mapping, baseCurrencyCode);
    const at = (name: (typeof BankImportTemplateHeaders)[number]) => header.indexOf(name);
    const fileRows = data.map((cells, index): SetupBankRow => {
      const bankName = cells[at("Bank Name")] ?? "";
      const byCode = accounts.find((account) => account.accountCode === cells[at("Account Code")]);
      const byTitle = accounts.filter((account) => bankName && account.accountTitle.toLowerCase().includes(bankName.toLowerCase()));
      return {
        key: `bank-file:${Date.now()}:${index}`,
        accountId: byCode?.accountId ?? (byTitle.length === 1 ? byTitle[0].accountId : ""),
        bankName,
        branch: cells[at("Branch")] ?? "",
        accountNumber: cells[at("Account Number")] ?? "",
        accountName: "",
        accountType: (BankAccountsAccountTypeOptions as readonly string[]).includes(cells[at("Account Type")] ?? "")
          ? cells[at("Account Type")]
          : "",
        seriesStart: cells[at("Series Start")] ?? "",
        seriesEnd: cells[at("Series End")] ?? "",
        seriesDigits: cells[at("Series Digits")] ?? "",
        currencyCode: cells[at("Currency")] || baseCurrencyCode,
        status: cells[at("Status")] === "Inactive" ? "Inactive" : "Active",
        fileAccountCode: cells[at("Account Code")] ?? "",
        selected: true,
        source: "file",
      };
    });
    // A second click, or a restored draft, already holds these rows; adding them again would import duplicates.
    const bankKey = (row: SetupBankRow) => `${row.bankName.trim().toLowerCase()}|${row.accountNumber.trim()}`;
    wizard.setBankRows((current) => {
      const present = new Set(current.map(bankKey));
      return [...current, ...fileRows.filter((row) => !present.has(bankKey(row)))];
    });
  }

  return (
    <div className={AccountingSetupStepCardClassName}>
      <div data-spotlight-id="accounting-setup-step-intro" className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-semibold">Bank Accounts</h2>
        <SetupHelp title="Bank Accounts">
          Accounts of your Cash in Bank Group are listed first, with a bank name taken from each title. You can link a bank to any active
          posting account, and several banks to one account. Enter each account number; a row without one is not saved. You can skip this
          step.
        </SetupHelp>
        <span className="ml-auto bg-black/5 px-3 py-1 text-xs font-semibold text-black/70">{wizard.importedCounts.banks} saved</span>
      </div>
      {/* Banks are activated only when complete (decision 2026-12-16): the user sees this before entering any row. */}
      <p className="mt-3 border border-sky-300 bg-sky-50 px-3 py-2 text-sm text-sky-950">
        Only complete rows are saved, with the status your file gives them (<span className="font-semibold">Active</span> when it gives
        none). An incomplete row is not saved: complete it, or remove it (untick a suggested row). Point at an icon in a row to see what it
        needs. You can add banks later in Bank Accounts.
      </p>
      {!canCreate && (
        <p
          data-spotlight-id="accounting-setup-step-problem"
          className="mt-2 border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900"
        >
          You do not have permission to add Bank Accounts. Ask your administrator, or skip this step.
        </p>
      )}
      {!wizard.cashInBankGroupId && (
        <p className="mt-2 text-sm text-black/70">
          No Cash in Bank Group is set in Default Accounts, so no accounts are suggested. Add rows by hand.
        </p>
      )}

      <div
        data-spotlight-id="accounting-setup-step-actions"
        className="mt-4 flex flex-wrap items-center gap-2 border border-black/10 bg-offwhite/60 p-2 text-sm"
      >
        <span className="px-1 text-black/70">
          {ready.length} ready to save{withoutNumber > 0 ? ` · ${withoutNumber} without a number` : ""}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {wizard.showOwnSteps && bankSheet && (
            <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={addWorkbookRows}>
              Add rows from your workbook
            </button>
          )}
          {canCreate && (
            <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => setDialogRows([])}>
              Import another file
            </button>
          )}
          {canCreate && (
            <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={addRow}>
              <Plus aria-hidden className="size-4" /> Add
            </button>
          )}
        </div>
      </div>

      <div data-spotlight-id="accounting-setup-step-table" className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[1280px] table-fixed border-collapse text-left text-sm">
          <colgroup>
            {showChoice && <col style={{ width: "2.75rem" }} />}
            <col style={{ width: "22%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "9rem" }} />
            <col style={{ width: "8rem" }} />
            <col style={{ width: "8rem" }} />
            <col style={{ width: "5.5rem" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "6.5rem" }} />
            <col style={{ width: "6.5rem" }} />
            {showActions && <col style={{ width: "6.5rem" }} />}
          </colgroup>
          <thead className="text-xs uppercase tracking-wide text-black/60">
            <tr>
              {showChoice && (
                <th className={`${headCell} text-center`}>
                  <input
                    type="checkbox"
                    className="size-4 align-middle accent-black"
                    aria-label="Tick all suggested bank accounts to save"
                    checked={allTicked}
                    onChange={(event) => tickAll(event.target.checked)}
                  />
                </th>
              )}
              <th className={headCell}>Account</th>
              <th className={headCell}>Bank name</th>
              <th className={headCell}>Account number</th>
              <th className={headCell}>Account type</th>
              <th className={headCell}>Series start</th>
              <th className={headCell}>Series end</th>
              <th className={headCell}>Digits</th>
              <th className={headCell}>Branch</th>
              <th className={headCell}>Currency</th>
              <th className={headCell}>Status</th>
              {showActions && <th className={headCell}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={columnCount} className="border border-black/10 px-2 py-6 text-center text-black/60">
                  {treeQuery.isPending ? "Loading accounts..." : "No bank accounts yet. Add one, import a file, or skip this step."}
                </td>
              </tr>
            )}
            {rows.map((row) => {
              // Every unsaved row gets a status (decision 2026-12-16); field messages show only on ticked rows.
              const problems = row.saved ? {} : validateSetupBankRow(row);
              const included = isSetupBankRowIncluded(row);
              const errors = included ? problems : {};
              const label = row.bankName.trim() || "this bank";
              const set = (change: Partial<SetupBankRow>) => upsert(row, change);
              const suggestedDigits = suggestSeriesDigits(row);
              const fileCodeNote =
                !row.accountId && row.fileAccountCode
                  ? `Your file links it to ${row.fileAccountCode}, which is not in your chart. Choose an account, or use Add Account Title in the list to create it.`
                  : "";
              // A message is an icon with a tooltip and the row is tinted, so each row keeps one height (user decision 2026-12-16).
              const issue = (error?: string, note?: string) =>
                error ? (
                  <SetupCellIssue message={note ? `${error} ${note}` : error} />
                ) : note ? (
                  <SetupCellIssue message={note} tone="info" />
                ) : null;
              const missing = Object.keys(problems).length;
              const hasErrors = Object.keys(errors).length > 0;
              const hasNotes = Boolean(fileCodeNote || row.status === "Inactive" || suggestedDigits);
              return (
                <tr
                  key={row.key}
                  className={joinClasses(
                    !included && "bg-black/[0.02] text-black/60",
                    included && !row.saved && hasErrors && "bg-red-50",
                    included && !row.saved && !hasErrors && hasNotes && "bg-amber-50",
                  )}
                >
                  {showChoice && (
                    <td className="border border-black/10 p-0 text-center align-middle">
                      {row.source === "suggested" && !row.saved && (
                        <input
                          type="checkbox"
                          className="size-4 align-middle accent-black"
                          aria-label={`Save ${label}`}
                          checked={row.selected}
                          onChange={(event) => set({ selected: event.target.checked })}
                        />
                      )}
                    </td>
                  )}
                  <td className={`${cell} relative`}>
                    <AppAdvancedDropdown
                      className="w-full min-w-0"
                      controlStyle={dropdownStyle}
                      title={`Account for ${label}`}
                      ariaInvalid={Boolean(errors.accountId)}
                      disabled={row.saved}
                      readOnly={row.saved}
                      preserveOptionOrder
                      showDescriptionTooltip
                      options={options}
                      value={row.accountId}
                      placeholder="Choose an account"
                      searchPlaceholder="Search account code or title"
                      addAction={
                        quickAdd.canAdd && !row.saved
                          ? {
                              label: "Add Account Title",
                              onClick: () => {
                                setAddingFor(row);
                                quickAdd.openDialog();
                              },
                            }
                          : undefined
                      }
                      onChange={(next) => {
                        const accountId = typeof next === "string" ? next : "";
                        const title = accounts.find((account) => account.accountId === accountId)?.accountTitle ?? "";
                        // The suggested name fills only an empty field.
                        set({ accountId, ...(row.bankName.trim() || !title ? {} : { bankName: suggestBankName(title) }) });
                      }}
                    />
                    {issue(errors.accountId, fileCodeNote)}
                  </td>
                  <td className={`${cell} relative`}>
                    <input
                      aria-label={`Bank name of row ${label}`}
                      className={control}
                      disabled={row.saved}
                      value={row.bankName}
                      onChange={(event) => set({ bankName: event.target.value })}
                    />
                    {issue(errors.bankName, row.status === "Inactive" ? "Inactive in your file; saved as inactive." : "")}
                  </td>
                  <td className={`${cell} relative`}>
                    <input
                      aria-label={`Account number of ${label}`}
                      aria-invalid={Boolean(errors.accountNumber)}
                      className={control}
                      disabled={row.saved}
                      value={row.accountNumber}
                      placeholder="Number missing"
                      onChange={(event) => set({ accountNumber: event.target.value })}
                    />
                    {issue(errors.accountNumber)}
                  </td>
                  <td className={`${cell} relative`}>
                    <select
                      aria-label={`Account type of ${label}`}
                      aria-invalid={Boolean(errors.accountType)}
                      className={control}
                      disabled={row.saved}
                      value={row.accountType}
                      onChange={(event) => set({ accountType: event.target.value })}
                    >
                      <option value="">Choose</option>
                      {BankAccountsAccountTypeOptions.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    {issue(errors.accountType)}
                  </td>
                  <td className={`${cell} relative`}>
                    <input
                      aria-label={`Series start of ${label}`}
                      className={control}
                      disabled={row.saved}
                      inputMode="numeric"
                      value={row.seriesStart}
                      placeholder="e.g. 000001"
                      onChange={(event) => set({ seriesStart: event.target.value })}
                    />
                    {issue(errors.seriesStart)}
                  </td>
                  <td className={`${cell} relative`}>
                    <input
                      aria-label={`Series end of ${label}`}
                      className={control}
                      disabled={row.saved}
                      inputMode="numeric"
                      value={row.seriesEnd}
                      placeholder="e.g. 999999"
                      onChange={(event) => set({ seriesEnd: event.target.value })}
                    />
                    {issue(errors.seriesEnd)}
                  </td>
                  <td className={`${cell} relative`}>
                    <input
                      aria-label={`Series digits of ${label}`}
                      title={errors.seriesDigits}
                      className={`${control} pr-12`}
                      disabled={row.saved}
                      inputMode="numeric"
                      value={row.seriesDigits}
                      onChange={(event) => set({ seriesDigits: event.target.value })}
                    />
                    {/* The fix sits on the same line as the value, so the row keeps one height. */}
                    {!row.saved && suggestedDigits && (
                      <button
                        type="button"
                        className="absolute right-1 top-1/2 -translate-y-1/2 border border-amber-500 bg-white px-1 text-xs font-semibold text-amber-900"
                        title={`${errors.seriesDigits ? `${errors.seriesDigits} ` : ""}Series Digits is how many digits a check number has: use ${suggestedDigits}.`}
                        onClick={() => set({ seriesDigits: suggestedDigits })}
                      >
                        Use {suggestedDigits}
                      </button>
                    )}
                    {!suggestedDigits && issue(errors.seriesDigits)}
                  </td>
                  <td className={cell}>
                    <input
                      aria-label={`Branch of ${label}`}
                      className={control}
                      disabled={row.saved}
                      value={row.branch}
                      placeholder="Optional"
                      onChange={(event) => set({ branch: event.target.value })}
                    />
                  </td>
                  <td className={cell}>
                    <AppAdvancedDropdown
                      className="w-full min-w-0"
                      controlStyle={dropdownStyle}
                      title={`Currency of ${label}`}
                      ariaInvalid={Boolean(errors.currencyCode)}
                      disabled={row.saved}
                      readOnly={row.saved}
                      isClearable={false}
                      menuMinWidth={320}
                      options={currencyOptions}
                      value={row.currencyCode}
                      placeholder="Currency"
                      searchPlaceholder="Search Currency"
                      onChange={(next) => set({ currencyCode: typeof next === "string" ? next : "" })}
                    />
                    {issue(errors.currencyCode)}
                  </td>
                  <td className={`${cell} text-xs`}>
                    {row.saved ? (
                      <span className="m-1 inline-block bg-emerald-50 px-2 py-1 font-semibold text-emerald-800">Saved</span>
                    ) : missing > 0 ? (
                      <span
                        className="m-1 inline-block bg-amber-50 px-2 py-1 font-semibold text-amber-900"
                        title={Object.values(problems).join(" ")}
                      >
                        Incomplete
                      </span>
                    ) : (
                      <span
                        className="m-1 inline-block bg-emerald-50 px-2 py-1 font-semibold text-emerald-800"
                        title={`Saved as ${row.status === "Inactive" ? "Inactive" : "Active"} when you review and save`}
                      >
                        Complete
                      </span>
                    )}
                  </td>
                  {showActions && (
                    <td className={`${cell} text-xs`}>
                      {!row.saved && row.source !== "suggested" && (
                        <button
                          type="button"
                          className="m-1 inline-flex items-center gap-1 text-red-700 underline"
                          aria-label={`Remove ${label}`}
                          onClick={() => wizard.setBankRows((current) => current.filter((item) => item.key !== row.key))}
                        >
                          <Trash2 aria-hidden className="size-3.5" /> Remove
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {dialogRows && (
        <BankAccountsImportDialog
          key={dialogKey}
          existingBanks={banks}
          initialRows={dialogRows.length > 0 ? dialogRows : undefined}
          isOpen
          onClose={() => {
            setDialogRows(null);
            setSavingKeys([]);
          }}
          onImportBanks={async (rowsToSave) => {
            const saved = await addBanks(rowsToSave);
            const savedNumbers = new Set(saved.map((bank) => bank.accountNumber.trim()));
            wizard.setBankRows((current) =>
              current.map((row) =>
                savingKeys.includes(row.key) && savedNumbers.has(row.accountNumber.trim()) ? { ...row, saved: true } : row,
              ),
            );
            wizard.addImported("banks", saved.length);
            return saved;
          }}
        />
      )}

      {quickAdd.isDialogOpen && addingFor && (
        <ChartOfAccountsDrawer
          account={null}
          accounts={quickAdd.accountTree}
          postingAccountType="ASSET"
          prefill={{
            ...(wizard.cashInBankGroupId ? { parentId: wizard.cashInBankGroupId } : {}),
            ...(addingFor.fileAccountCode ? { accountNumber: addingFor.fileAccountCode } : {}),
            ...(addingFor.bankName.trim() ? { accountName: `Cash in Bank - ${addingFor.bankName.trim()}` } : {}),
          }}
          requireUniqueTitle
          isOpen
          isSaving={quickAdd.isSaving}
          mode="add"
          onClose={quickAdd.closeDialog}
          onSave={(values) => void quickAdd.saveAccount(values)}
        />
      )}

      <AccountingSetupStepFooter wizard={wizard} onBack={() => wizard.moveBy(-1)}>
        <button
          type="button"
          className={moduleHeaderActionClassNames.secondary}
          disabled={!canCreate || ready.length === 0}
          onClick={() => {
            setSavingKeys(ready.map((row) => row.key));
            setDialogKey((key) => key + 1);
            setDialogRows(toBankImportRowsFromSetup(ready, codeById));
          }}
        >
          Review and save {ready.length}
        </button>
        <button type="button" className={moduleHeaderActionClassNames.primary} onClick={() => wizard.moveBy(1)}>
          Continue
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}
