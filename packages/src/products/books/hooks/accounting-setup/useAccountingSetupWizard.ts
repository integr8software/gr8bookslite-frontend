"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AccountingSetupStatusResponseDtoSetupPath } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import toast from "react-hot-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { HasAuthProfileModulePermission } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { useAccountingSetupStatus } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupStatus";
import {
  AccountingSetupQueryKeys,
  analyzeSetupRecords,
  analyzeSetupWorkbook,
  applyStandardChartOfAccounts,
  completeAccountingSetup,
  fetchAccountingSetupDraft,
  fetchAccountingSetupRecommendations,
  fetchStandardRecordGroups,
  importChartOfAccounts,
  previewChartWorkbook,
  resetAccountingSetup,
  saveAccountingSetupDraft,
  suggestItemCategories,
} from "@gr8books/frontend/products/books/services/accounting-setup/AccountingSetupApi";
import { AccountDefaultsQueryKeys, fetchAccountDefaults } from "@gr8books/frontend/products/books/services/financial-setup/account-defaults/AccountDefaultsApi";
import type { AccountDefaultRole } from "@gr8books/frontend/products/books/types/financial-setup/account-defaults/AccountDefaultsTypes";
import { fetchPostingAccountLookupOptions } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsLookupApi";
import { ChartOfAccountsScope } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsQueryKeys";
import {
  AccountingSetupWelcomeStorageKey,
  adjacentSetupStep,
  DefaultChartGroupOptions,
  OwnSuggestionGroups,
  RecordKindByGroup,
  RecordModuleCodes,
  setupStepIndex,
  SetupStepIds,
  UploadedRecordPageSize,
  SetupRowStatus,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { readSetupWorkbook, toWorkbookRows, toWorkbookSamples } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupWorkbookData";
import { isCodeFormatFailure } from "@gr8books/frontend/products/books/data/accounting-setup/ChartAccountImportData";
import { fetchModuleSettings, saveChartOfAccountsSettings } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { ModuleSettingsQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsQueryKeys";
import { isSetupBankRowIncluded } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupTreeData";
import { fromAccountingSetupDraft, toAccountingSetupDraft } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupDraftData";
import {
  removeCategoryNode,
  toCategoryPayload,
  toStandardCategoryTree,
  updateCategoryNode,
} from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupTreeData";
import { isRecordReady, validateCategoryTree, validateSetupBankRow } from "@gr8books/frontend/products/books/validations/accounting-setup/AccountingSetupValidation";
import type {
  AccountingSetupDraft,
  AccountingSetupPath,
  ChartAccountImportFailure,
  ChartMappingSuggestion,
  ChartRowSuggestion,
  ChartAccountImportRow,
  ChartGroupOptions,
  CompleteAccountingSetupResult,
  LegacyCategoryEdits,
  ItemCategoryAccountField,
  SetupBankRow,
  SetupCategoryAccountPicks,
  SetupItemCategoryNode,
  SetupRecordItem,
  SetupRecordKind,
  SetupRecordOverride,
  SetupRecordSource,
  SetupRecords,
  SetupRowResult,
  SetupStepId,
  StandardRecordGroup,
  WorkbookSheet,
  WorkbookSheetMapping,
} from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

const accountIdOf = (kind: keyof SetupRecords, record: SetupRecords[keyof SetupRecords][number]) =>
  kind === "disbursementTypes" ? (record as SetupRecords["disbursementTypes"][number]).expenseCoaId : (record as SetupRecords["services"][number]).revenueCoaId;

function toRecordItems(records: SetupRecords, prefix: string, source: SetupRecordSource): SetupRecordItem[] {
  return (Object.keys(records) as Array<keyof SetupRecords>).flatMap((kind) =>
    records[kind].map((record, index) => {
      const accountId = accountIdOf(kind, record);
      return { key: `${prefix}:${kind}:${index}`, kind, name: record.name, accountId, selected: true, source, accountSource: accountId ? "suggested" : undefined };
    }),
  );
}

/** Values a row added by the user starts with. */
const AddedRecordDefaults: Partial<Record<SetupRecordKind, Partial<SetupRecordItem>>> = {
  discounts: { discountType: "SALES", valueType: "PERCENTAGE", value: 0 },
  creditDebitTypes: { memoKind: "CREDIT", description: "" },
};

/** A record list waiting for the user to accept its limits before it is read (more than one page, or more than one sheet). */
type PendingRecordUpload = { fileName: string; sheet: WorkbookSheet; sheetCount: number; kind: SetupRecordKind };

/** What the stepper is waiting to do after the user confirms: leave a step with unsaved changes, or start over. */
type PendingAction = { kind: "leave"; stepId: SetupStepId } | { kind: "startOver" };

const OwnSetupPath = AccountingSetupStatusResponseDtoSetupPath.OWN;

export function useAccountingSetupWizard() {
  const queryClient = useQueryClient();
  const companyId = useAppStore((state) => state.activeCompanyId);
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const statusQuery = useAccountingSetupStatus();
  const status = statusQuery.data;
  const [chosenPath, setChosenPath] = useState<AccountingSetupPath | null>(null);
  const [stepId, setStepId] = useState<SetupStepId | null>(null);
  const [visitedStepIds, setVisitedStepIds] = useState<SetupStepId[]>([]);
  /** Default Accounts form's live count of empty required roles, shown on its card while it is open. */
  const [defaultAccountsLiveMissing, setDefaultAccountsLiveMissing] = useState<number | null>(null);

  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<CompleteAccountingSetupResult | null>(null);
  /** Finish results by row key, from the server (decision 2026-12-15). */
  const [results, setResults] = useState<Record<string, SetupRowResult>>({});

  // Workbook: kept in memory for the chart, bank and party steps.
  const [workbook, setWorkbook] = useState<{ fileName: string; sheets: WorkbookSheet[]; source: "AI" | "HEADERS" } | null>(null);
  const [mappings, setMappings] = useState<WorkbookSheetMapping[]>([]);
  const [chartRows, setChartRows] = useState<ChartAccountImportRow[]>([]);
  const [chartFailures, setChartFailures] = useState<ChartAccountImportFailure[]>([]);
  const [chartSuggestions, setChartSuggestions] = useState<ChartRowSuggestion[]>([]);
  const [mappingSuggestions, setMappingSuggestions] = useState<ChartMappingSuggestion[]>([]);
  const [editedRows, setEditedRows] = useState<Set<number>>(new Set());
  const [addedRowNumbers, setAddedRowNumbers] = useState<number[]>([]);
  const [groupOptions, setGroupOptions] = useState<ChartGroupOptions>(DefaultChartGroupOptions);

  // Records: AI suggestions and default lists, plus rows from the user's own lists or added by hand, with the user's edits on top.
  const [uploadedRecords, setUploadedRecords] = useState<SetupRecordItem[]>([]);
  const [suggestedRecords, setSuggestedRecords] = useState<SetupRecordItem[] | null>(null);
  const [memoSuggestions, setMemoSuggestions] = useState<AccountingSetupDraft["memoSuggestions"]>(null);
  const [recordOverrides, setRecordOverrides] = useState<Record<string, SetupRecordOverride>>({});
  const [importedCounts, setImportedCounts] = useState({ banks: 0, parties: 0 });
  // Import batches report counts before a re-render, so the latest counts also live in a ref.
  const importedCountsRef = useRef(importedCounts);
  const setCounts = (next: typeof importedCounts) => {
    importedCountsRef.current = next;
    setImportedCounts(next);
  };
  const [pendingRecordUpload, setPendingRecordUpload] = useState<PendingRecordUpload | null>(null);
  const [categoryTree, setCategoryTree] = useState<SetupItemCategoryNode[] | null>(null);
  const [approvedCategoryKeys, setApprovedCategoryKeys] = useState<string[]>([]);
  const [excludedCategoryKeys, setExcludedCategoryKeys] = useState<string[]>([]);
  const [categoryAccounts, setCategoryAccounts] = useState<Record<string, SetupCategoryAccountPicks>>({});
  const [bankRows, setBankRows] = useState<SetupBankRow[]>([]);
  const [skipKeys, setSkipKeys] = useState<string[]>([]);
  /** Item category edits of a draft from before the tree, waiting for the standard tree to load. */
  const [legacyCategories, setLegacyCategories] = useState<LegacyCategoryEdits | null>(null);

  // Setup stays IN_PROGRESS until Finish; a reload resumes the chosen path. A chart saved before the path was stored counts as an own chart.
  const setupPath = chosenPath ?? status?.setupPath ?? (status?.status === "IN_PROGRESS" ? OwnSetupPath : null);
  const inWizard = chosenPath !== null || stepId !== null;
  const showOwnSteps = setupPath === OwnSetupPath;
  const showStandardSteps = setupPath === "STANDARD";
  const showSteps = showOwnSteps || showStandardSteps;
  const hasChart = (status?.chartAccountCount ?? 0) > 0;
  // A company that already has accounts (uploaded earlier) continues at Default Accounts.
  const currentStepId: SetupStepId = stepId ?? (status?.status === "IN_PROGRESS" && hasChart ? "defaultAccounts" : "chart");
  const currentIndex = setupStepIndex(currentStepId);

  // Draft (decision 2026-12-14): the wizard's unsaved work is kept on the server until Finish and restored once on load.
  const canKeepDraft = status?.canSetUp === true && status.status !== "COMPLETE";
  const draftQuery = useQuery({
    queryKey: AccountingSetupQueryKeys.draft(companyId),
    queryFn: fetchAccountingSetupDraft,
    enabled: canKeepDraft,
    staleTime: Infinity,
  });
  const [draftApplied, setDraftApplied] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  // Restored chart preview whose workbook sheets were too large to keep: changing sheet mappings needs the file again.
  const [draftWithoutWorkbook, setDraftWithoutWorkbook] = useState(false);
  if (!draftApplied && status && draftQuery.isFetched) {
    setDraftApplied(true);
    setResults(draftQuery.data?.results ?? {});
    // Only before the user has moved; a draft is never applied over newer work.
    const draft = chosenPath === null && stepId === null ? fromAccountingSetupDraft(draftQuery.data?.draft) : null;
    // A saved chart fixes the path; without one, only the own chart's upload can be resumed.
    const path = status.setupPath ?? (hasChart ? null : draft?.path === OwnSetupPath ? OwnSetupPath : null);
    if (draft && path) {
      // The own chart's later steps open only once its chart is saved.
      setChosenPath(path);
      setStepId(path === OwnSetupPath && !hasChart ? "chart" : draft.stepId);
      setVisitedStepIds(draft.visitedStepIds);
      if (draft.workbook?.sheets) setWorkbook({ fileName: draft.workbook.fileName, source: draft.workbook.source, sheets: draft.workbook.sheets });
      setDraftWithoutWorkbook(Boolean(draft.workbook && !draft.workbook.sheets));
      setMappings(draft.mappings);
      setChartRows(draft.chartRows);
      setChartFailures(draft.chartFailures);
      setChartSuggestions(draft.chartSuggestions);
      setMappingSuggestions(draft.mappingSuggestions);
      setEditedRows(new Set(draft.editedRows));
      setAddedRowNumbers(draft.addedRowNumbers);
      if (draft.groupOptions) setGroupOptions(draft.groupOptions);
      setUploadedRecords(draft.uploadedRecords);
      setSuggestedRecords(draft.suggestedRecords);
      setMemoSuggestions(draft.memoSuggestions);
      setRecordOverrides(draft.recordOverrides);
      setCounts(draft.importedCounts);
      setCategoryTree(draft.categoryTree);
      setApprovedCategoryKeys(draft.approvedCategoryKeys);
      setExcludedCategoryKeys(draft.excludedCategoryKeys);
      setCategoryAccounts(draft.categoryAccounts);
      setBankRows(draft.bankRows);
      setSkipKeys(draft.skipKeys);
      if (draft.legacyCategories) setLegacyCategories(draft.legacyCategories);
      setDraftSavedAt(draftQuery.data?.savedAt ?? null);
    }
  }

  /** The draft as it would be with the given changes applied (state updates are not visible until the next render). */
  function buildDraft(changes: Partial<AccountingSetupDraft> = {}) {
    return toAccountingSetupDraft({
      path: setupPath,
      stepId: currentStepId,
      visitedStepIds: visitedStepIds.includes(currentStepId) ? visitedStepIds : [...visitedStepIds, currentStepId],
      workbook: workbook ? { fileName: workbook.fileName, source: workbook.source, sheets: workbook.sheets } : null,
      mappings,
      chartRows,
      chartFailures,
      chartSuggestions,
      mappingSuggestions,
      editedRows: [...editedRows],
      addedRowNumbers,
      groupOptions,
      uploadedRecords,
      suggestedRecords,
      memoSuggestions,
      recordOverrides,
      importedCounts,
      categoryTree,
      approvedCategoryKeys,
      excludedCategoryKeys,
      categoryAccounts,
      bankRows,
      skipKeys,
      ...changes,
    });
  }

  /** Saves the draft. Silent saves (on step changes) never interrupt the user; a failed one is retried on the next. */
  async function saveDraft(changes: Partial<AccountingSetupDraft> = {}, silent = true) {
    if (!canKeepDraft) return;
    try {
      const draft = buildDraft(changes);
      const saved = await saveAccountingSetupDraft(draft);
      setDraftSavedAt(saved.savedAt);
      // The draft query never refetches (staleTime Infinity): a remounted wizard must restore this draft, not the one read on load,
      // or its autosave writes the older state over this one (QA 2026-12-17: the workbook and chart preview were lost).
      queryClient.setQueryData(AccountingSetupQueryKeys.draft(companyId), (current: typeof draftQuery.data) =>
        current ? { ...current, draft, savedAt: saved.savedAt } : { draft, savedAt: saved.savedAt, results: {} },
      );
      if (!silent) toast.success("Draft saved.");
    } catch (error) {
      if (!silent) toast.error(getApiErrorMessage(error, "Could not save the draft."));
    }
  }

  // Edits inside a step are kept too (QA 2026-12-16: bank rows added from the workbook were lost on reload): saved 1.5 s after
  // the last change, silently, like the saves on step changes.
  useEffect(() => {
    if (!draftApplied || !setupPath) return;
    const timer = setTimeout(() => void saveDraft(), 1500);
    return () => clearTimeout(timer);
    // saveDraft reads the latest state of this render; the list is what the user edits inside a step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankRows, recordOverrides, uploadedRecords, categoryTree, categoryAccounts, chartRows, editedRows, visitedStepIds]);

  const standardRecordsQuery = useQuery({
    queryKey: AccountingSetupQueryKeys.standardRecords(companyId),
    queryFn: fetchStandardRecordGroups,
    enabled: showSteps,
    staleTime: Infinity,
  });
  // Required accounts still unset; shown on the stepper and the review step.
  const setupRolesQuery = useQuery({
    queryKey: AccountDefaultsQueryKeys.scope("setup"),
    queryFn: () => fetchAccountDefaults("setup"),
    enabled: showSteps && hasChart,
  });
  const missingRequired = (roles: AccountDefaultRole[] | undefined) =>
    roles?.filter((role) => role.required && (!role.account || role.issue)).map((role) => role.label) ?? null;
  // A disabled query keeps its last data (for example after Start over), so roles count only while a chart's steps are shown.
  const missingDefaultAccounts = showSteps && hasChart ? missingRequired(setupRolesQuery.data) : null;
  /** The Cash in Bank Group account (BM:CASH_IN_BANK_PARENT), whose accounts the Bank Accounts step lists first. */
  /** Accounts of Cash on Hand, Petty Cash Fund and Revolving Fund: never suggested as banks. */
  const cashFundAccountIds = new Set(
    (setupRolesQuery.data ?? [])
      .filter((role) => ["CV:CASH_ON_HAND", "CD:PETTY_CASH_FUND", "CD:REVOLVING_FUND"].includes(`${role.moduleCode}:${role.accountRole}`))
      .flatMap((role) => (role.account?.id ? [role.account.id] : [])),
  );
  const cashInBankGroupId = setupRolesQuery.data?.find((role) => role.moduleCode === "BM" && role.accountRole === "CASH_IN_BANK_PARENT" && !role.issue)?.account?.id ?? null;

  const recommendationsQuery = useQuery({
    queryKey: AccountingSetupQueryKeys.recommendations(companyId),
    queryFn: fetchAccountingSetupRecommendations,
    // Default Accounts reads the mapping suggestions; the record rows are asked for only once, then kept in the draft.
    enabled: showOwnSteps && hasChart && draftApplied && (currentStepId === "defaultAccounts" || suggestedRecords === null || memoSuggestions === null) && currentStepId !== "chart",
    staleTime: Infinity,
  });
  const recommendations = recommendationsQuery.data;
  // The first suggested rows are frozen in the draft, so a reload or a new AI answer never swaps rows the user already edited.
  // Only after the draft was applied (a later render), so the save never uses the state from before the draft was restored.
  if (draftApplied && showOwnSteps && recommendations && suggestedRecords === null) {
    const frozen = toRecordItems(recommendations.records, "ai", "suggested");
    setSuggestedRecords(frozen);
    void saveDraft({ suggestedRecords: frozen });
  }
  // Frozen apart from the rows, so a draft saved before memo suggestions existed still gets them the next time they are read.
  // An empty answer (AI failed) is not kept, so the next time the suggestions are read they are asked for again.
  if (draftApplied && showOwnSteps && recommendations?.memoAccounts?.length && memoSuggestions === null) {
    const frozenMemo = recommendations.memoAccounts;
    setMemoSuggestions(frozenMemo);
    void saveDraft({ memoSuggestions: frozenMemo });
  }
  const postingAccountsQuery = useQuery({
    queryKey: AccountingSetupQueryKeys.postingAccounts(companyId),
    queryFn: () => fetchPostingAccountLookupOptions(),
    // Loaded as soon as a chart is saved: default rows get their accounts from it, so the stepper never warns about them early.
    enabled: showSteps && hasChart,
  });
  const suggestedAccountIds = useMemo(
    () => Object.fromEntries((recommendations?.mappings ?? []).map((mapping) => [`${mapping.moduleCode}:${mapping.accountRole}`, mapping.chartAccountId])),
    [recommendations],
  );

  const postingAccounts = useMemo(() => postingAccountsQuery.data ?? [], [postingAccountsQuery.data]);
  const standardRecordGroups = useMemo(() => standardRecordsQuery.data ?? [], [standardRecordsQuery.data]);
  /** Own chart: these groups list its own suggested or uploaded rows instead of the default list. */
  const usesOwnSuggestions = (group: StandardRecordGroup) => showOwnSteps && OwnSuggestionGroups.includes(group);

  /** The target module's create permission; Admin and Super Admin always have it, as in the backend (each module checks again). */
  const canCreateModule = (moduleCode: string) => HasAuthProfileModulePermission(authProfileQuery.data, moduleCode, "create");
  const canCreate = (kind: SetupRecordKind) => canCreateModule(RecordModuleCodes[kind]);

  // Default list rows; their account codes become this company's account ids once the posting accounts load. Item categories have their own tree.
  const setupRoles = setupRolesQuery.data;
  const standardItems = useMemo(() => {
    const accountIdByCode = new Map(postingAccounts.map((account) => [account.accountCode, account.accountId]));
    const postingIds = new Set(postingAccounts.map((account) => account.accountId));
    // Own chart: the standard codes are not in it, so Credit and Debit Types take AI's account (QA 2026-12-16).
    const memos = showOwnSteps ? (memoSuggestions ?? []) : [];
    const memoAccountIds = new Map(
      memos.flatMap((memo) => (memo.accountId && postingIds.has(memo.accountId) ? [[`${memo.memoKind}:${memo.name}`, memo.accountId] as const] : [])),
    );
    const memoNewAccounts = new Map(memos.flatMap((memo) => (memo.newAccount ? [[`${memo.memoKind}:${memo.name}`, memo.newAccount] as const] : [])));
    // When AI left a memo empty, three have one clear account from the saved Default Accounts (QA 2026-12-16: AI answers vary).
    const savedRoleAccount = (key: string) => {
      const id = setupRoles?.find((role) => `${role.moduleCode}:${role.accountRole}` === key && !role.issue)?.account?.id;
      return id && postingIds.has(id) ? id : "";
    };
    const bankCharges = postingAccounts.filter((account) => account.accountType === "EXPENSE" && /bank charge/i.test(account.accountTitle));
    const memoRulePick = (name: string) =>
      name === "EWT Adjustment"
        ? savedRoleAccount("TXM:CREDITABLE_WITHHOLDING_TAX_ACCOUNT")
        : name === "Tax Adjustment"
          ? savedRoleAccount("TXM:OUTPUT_VAT_ACCOUNT")
          : name === "Bank Charge" && bankCharges.length === 1
            ? bankCharges[0].accountId
            : "";
    // Own chart: discounts reuse an active discount account of the group's type (Sales: Revenue, Purchases: Expense) when there is one.
    const discountAccountId = (discountType?: string) => {
      const isPurchase = discountType === "PURCHASES";
      const type = isPurchase ? "EXPENSE" : "REVENUE";
      const title = isPurchase ? /purchase discount/i : /sales discount/i;
      return postingAccounts.find((account) => account.accountType === type && title.test(account.accountTitle))?.accountId ?? "";
    };
    return standardRecordGroups
      .filter(({ group }) => group !== "ITEM_CATEGORIES" && !(showOwnSteps && OwnSuggestionGroups.includes(group)))
      .flatMap(({ group, records: defaults }) =>
        defaults.map((record, index): SetupRecordItem => {
          const defaultId = (record.accountCode && accountIdByCode.get(record.accountCode)) || "";
          const suggestedId = defaultId
            ? ""
            : group === "CREDIT_DEBIT_TYPES"
              ? memoAccountIds.get(`${record.memoKind}:${record.name}`) || (showOwnSteps ? memoRulePick(record.name) : "")
              : group === "DISCOUNTS" && showOwnSteps
                ? discountAccountId(record.discountType)
                : "";
          const accountId = defaultId || suggestedId;
          return {
            key: `std:${group}:${index}`,
            kind: RecordKindByGroup[group],
            name: record.name,
            accountId,
            // An uploaded chart gets no default discounts ticked; the user picks the ones the company gives (QA 2026-12-16).
            selected: !(group === "DISCOUNTS" && showOwnSteps),
            source: "standard",
            accountSource: defaultId ? "default" : suggestedId ? "suggested" : undefined,
            description: record.description,
            details: record.details,
            accountTitle: record.accountTitle,
            discountType: record.discountType,
            valueType: record.valueType,
            value: record.value,
            memoKind: record.memoKind,
            newAccount: group === "CREDIT_DEBIT_TYPES" && !accountId ? memoNewAccounts.get(`${record.memoKind}:${record.name}`) : undefined,
          };
        }),
      );
  }, [standardRecordGroups, postingAccounts, showOwnSteps, memoSuggestions, setupRoles]);

  const records = useMemo(
    () =>
      [...(showOwnSteps ? (suggestedRecords ?? []) : []), ...standardItems, ...uploadedRecords].map((item) => ({ ...item, ...recordOverrides[item.key] })),
    [suggestedRecords, showOwnSteps, standardItems, uploadedRecords, recordOverrides],
  );
  const accountsLoaded = postingAccountsQuery.isSuccess;
  const readyAccounts = accountsLoaded ? postingAccounts : undefined;
  /** Ticked rows the user may create; rows of a module without create permission are never sent. */
  // Added and file rows have no tick box (decision 2026-12-16): they are always in until deleted.
  const isRowSelected = (item: SetupRecordItem) => (item.selected || item.source === "added" || item.source === "file") && canCreate(item.kind);
  const selectedRecords = records.filter((item) => isRowSelected(item) && isRecordReady(item, readyAccounts));
  /** Ticked rows that still miss something: they block Finish until completed or unticked, and are never dropped silently. */
  const incompleteRecords = accountsLoaded
    ? records.filter((item) => isRowSelected(item) && !isRecordReady(item, readyAccounts) && results[item.key]?.status !== SetupRowStatus.Saved)
    : [];
  const recordsOf = (group: StandardRecordGroup) => records.filter((item) => item.kind === RecordKindByGroup[group]);

  /** How many of the group's rows Finish creates, out of how many are listed. */
  function groupSummary(group: StandardRecordGroup) {
    const kind = RecordKindByGroup[group];
    return {
      count: selectedRecords.filter((item) => item.kind === kind).length,
      total: recordsOf(group).length,
      incomplete: incompleteRecords.filter((item) => item.kind === kind).length,
    };
  }

  // Item categories (decision 2026-12-15): standard starts from the default tree; own starts from suggestions on its chart, never the default list.
  const standardCategoryTree = useMemo(
    () => toStandardCategoryTree(standardRecordGroups.find((item) => item.group === "ITEM_CATEGORIES")?.records ?? []),
    [standardRecordGroups],
  );
  const categorySuggestionsQuery = useQuery({
    queryKey: AccountingSetupQueryKeys.itemCategorySuggestions(companyId),
    queryFn: () => suggestItemCategories(),
    enabled: showOwnSteps && hasChart && currentStepId === "ITEM_CATEGORIES" && categoryTree === null,
    staleTime: Infinity,
  });
  const suggestedCategoryTree = useMemo(
    () =>
      (categorySuggestionsQuery.data?.categories ?? []).map(
        (category, index): SetupItemCategoryNode => ({ key: `ai-cat:${index}`, name: category.name, basedOn: category.basedOn, source: "suggested", children: [] }),
      ),
    [categorySuggestionsQuery.data],
  );
  // An old draft's item category edits are applied once, then saved with the draft. Standard path: renames and unticks of the
  // default list plus added names. Own path: added names on top of its suggestions; the standard list is never copied.
  const legacyBase = showOwnSteps ? (categorySuggestionsQuery.isFetched ? suggestedCategoryTree : null) : standardCategoryTree.length > 0 ? standardCategoryTree : null;
  if (legacyCategories && categoryTree === null && legacyBase) {
    const migrated = [
      ...legacyBase.map((node, index) => (!showOwnSteps && legacyCategories.renames[index] ? { ...node, name: legacyCategories.renames[index] } : node)),
      ...legacyCategories.added.map((name, index): SetupItemCategoryNode => ({ key: `legacy-cat-${index}`, name, source: "added", children: [] })),
    ];
    const excluded = showOwnSteps ? [] : legacyCategories.excluded.flatMap((index) => (legacyBase[index] ? [legacyBase[index].key] : []));
    const nextExcluded = [...new Set([...excludedCategoryKeys, ...excluded])];
    setLegacyCategories(null);
    setCategoryTree(migrated);
    setExcludedCategoryKeys(nextExcluded);
    void saveDraft({ categoryTree: migrated, excludedCategoryKeys: nextExcluded });
  }
  const effectiveCategoryTree = categoryTree ?? (showOwnSteps ? suggestedCategoryTree : standardCategoryTree);
  const selectedCategoryRoots = effectiveCategoryTree.filter((node) => !excludedCategoryKeys.includes(node.key) && canCreate("itemCategories"));
  const categoryErrors = validateCategoryTree(selectedCategoryRoots);
  const editCategories = (change: (tree: SetupItemCategoryNode[]) => SetupItemCategoryNode[]) => setCategoryTree(change(effectiveCategoryTree));

  const bankIssues = bankRows.filter((row) => isSetupBankRowIncluded(row) && !row.saved && Object.keys(validateSetupBankRow(row)).length > 0).length;
  const failedKeys = Object.entries(results)
    .filter(([key, value]) => value.status === SetupRowStatus.Failed && !skipKeys.includes(key))
    .map(([key]) => key);

  // Stepper: a step not open now shows what it still needs.
  const stepIssues: (string | null)[] = SetupStepIds.map((id) => {
    // A step not opened yet shows nothing; its needs appear once the user gets there (decision 2026-12-16).
    if (id !== currentStepId && !visitedStepIds.includes(id)) return null;
    if (id === "defaultAccounts" && currentStepId === "defaultAccounts" && defaultAccountsLiveMissing !== null)
      return defaultAccountsLiveMissing > 0 ? `${defaultAccountsLiveMissing} required account(s) missing` : null;
    if (id === "chart") return showSteps && !hasChart ? "Chart not saved yet" : null;
    if (id === "defaultAccounts") return missingDefaultAccounts && missingDefaultAccounts.length > 0 ? `${missingDefaultAccounts.length} required account(s) missing` : null;
    if (id === "ITEM_CATEGORIES") return Object.keys(categoryErrors).length > 0 ? "Some categories need a name" : null;
    if (id === "bankAccounts") return bankIssues > 0 ? `${bankIssues} row(s) to complete` : null;
    if (id === "review") return failedKeys.length > 0 ? `${failedKeys.length} row(s) failed` : null;
    if (id === "parties") return null;
    const incomplete = incompleteRecords.filter((item) => item.kind === RecordKindByGroup[id]).length;
    return incomplete > 0 ? `${incomplete} row(s) to complete` : null;
  });

  /** Default Accounts cannot be skipped (decision 2026-12-16): later steps open once every required account is saved. */
  const defaultAccountsDone = missingDefaultAccounts !== null && missingDefaultAccounts.length === 0;

  /** Steps up to Default Accounts open once a chart is saved (own chart); the steps after it open once Default Accounts is complete. */
  function canOpenStep(index: number) {
    if (index === currentIndex || !showSteps) return false;
    if (SetupStepIds[index] === "chart") return true;
    if (!(showStandardSteps || hasChart)) return false;
    return index <= setupStepIndex("defaultAccounts") || defaultAccountsDone;
  }

  // A step with unsaved changes (Default Accounts) asks before the stepper leaves it.
  const [isStepDirty, setStepDirty] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  /** Moves to a step; the step being left has nothing unsaved. */
  // The step on screen counts as opened, whichever way it was reached.
  if (!visitedStepIds.includes(currentStepId)) setVisitedStepIds([...visitedStepIds, currentStepId]);
  const moveToStep = (next: SetupStepId) => {
    setStepDirty(false);
    setStepId(next);
    void saveDraft({ stepId: next });
  };
  function goToStep(index: number) {
    const next = SetupStepIds[index];
    if (!next || !canOpenStep(index)) return;
    if (isStepDirty) setPendingAction({ kind: "leave", stepId: next });
    else moveToStep(next);
  }
  const goToStepId = (id: SetupStepId) => goToStep(setupStepIndex(id));
  // A draft or a later change may leave a step after Default Accounts open while required accounts are missing: go back to it.
  if (stepId && !result && missingDefaultAccounts && missingDefaultAccounts.length > 0 && setupStepIndex(stepId) > setupStepIndex("defaultAccounts")) {
    setStepId("defaultAccounts");
  }

  /** After Default Accounts is saved: continue only when every required account is set; the saved accounts are read again first. */
  async function continueAfterDefaultAccounts() {
    // The default lists read the saved Employee Advances account (Cash Advance Types), so they are read again (QA 2026-12-16).
    await Promise.all([refreshStatus(), queryClient.invalidateQueries({ queryKey: AccountingSetupQueryKeys.standardRecords(companyId) })]);
    const roles = await queryClient.fetchQuery({ queryKey: AccountDefaultsQueryKeys.scope("setup"), queryFn: () => fetchAccountDefaults("setup"), staleTime: 0 });
    const missing = missingRequired(roles) ?? [];
    if (missing.length > 0) {
      toast.error(`Set the required accounts before you continue: ${missing.join(", ")}.`);
      return;
    }
    moveBy(1);
  }
  /** Back or forward one step from the current one. */
  const moveBy = (offset: 1 | -1) => {
    const next = adjacentSetupStep(currentStepId, offset);
    if (next) moveToStep(next);
  };

  // Status only: refetching recommendations would run the AI suggestions again.
  const refreshStatus = () => queryClient.invalidateQueries({ queryKey: AccountingSetupQueryKeys.status(companyId) });

  async function run(label: string, task: () => Promise<void>, failure: string) {
    setBusy(label);
    try {
      await task();
    } catch (error) {
      toast.error(getApiErrorMessage(error, failure));
    } finally {
      setBusy(null);
    }
  }

  /** Start over: deletes the saved chart and its Default Accounts, which the backend refuses once other records use them. */
  const startOver = () =>
    run(
      "reset",
      async () => {
        await resetAccountingSetup();
        setWorkbook(null);
        setMappings([]);
        setChartRows([]);
        setChartFailures([]);
        setChartSuggestions([]);
        setMappingSuggestions([]);
        setEditedRows(new Set());
        setAddedRowNumbers([]);
        setUploadedRecords([]);
        setSuggestedRecords(null);
        setMemoSuggestions(null);
        setRecordOverrides({});
        setCounts({ banks: 0, parties: 0 });
        setCategoryTree(null);
        setApprovedCategoryKeys([]);
        setExcludedCategoryKeys([]);
        setCategoryAccounts({});
        setBankRows([]);
        setSkipKeys([]);
        setResults({});
        queryClient.removeQueries({ queryKey: AccountingSetupQueryKeys.recommendations(companyId) });
        // The backend cleared the draft and the Finish results with the chart.
        queryClient.removeQueries({ queryKey: AccountingSetupQueryKeys.draft(companyId) });
        // The old chart's Default Accounts checks would otherwise stay cached and warn on the chart choice screen.
        queryClient.removeQueries({ queryKey: AccountDefaultsQueryKeys.scope("setup") });
        setDraftSavedAt(null);
        setDraftWithoutWorkbook(false);
        await Promise.all([refreshStatus(), queryClient.invalidateQueries({ queryKey: AccountDefaultsQueryKeys.all })]);
        setChosenPath(null);
        setStepId(null);
        setVisitedStepIds([]);
        toast.success(hasChart ? "The saved chart was removed. Choose a chart to start again." : "The upload was cleared. Choose a chart to start again.");
      },
      "Could not start over.",
    ).finally(() => setPendingAction(null));

  const chooseStandardChart = () =>
    run(
      "standard",
      async () => {
        await applyStandardChartOfAccounts();
        await Promise.all([refreshStatus(), queryClient.invalidateQueries({ queryKey: AccountDefaultsQueryKeys.all })]);
        toast.success("Standard Chart of Accounts created and saved. Review it, then its default accounts.");
        setChosenPath("STANDARD");
        setStepId("chart");
        void saveDraft({ path: "STANDARD", stepId: "chart" });
      },
      "Could not create the standard Chart of Accounts.",
    );

  async function loadChartPreview(sheets: WorkbookSheet[], nextMappings: WorkbookSheetMapping[], groups = groupOptions) {
    const mapping = nextMappings.find((item) => item.kind === "CHART_OF_ACCOUNTS");
    const sheet = mapping && sheets.find((item) => item.name === mapping.name);
    setEditedRows(new Set());
    if (!mapping || !sheet) {
      setChartRows([]);
      setChartFailures([]);
      setChartSuggestions([]);
      setMappingSuggestions([]);
      setAddedRowNumbers([]);
      return;
    }
    const preview = await previewChartWorkbook(toWorkbookRows(sheet), mapping, groups);
    setChartRows(preview.rows);
    setChartFailures(preview.failures);
    setChartSuggestions(preview.suggestions ?? []);
    setMappingSuggestions(preview.mappingSuggestions ?? []);
    setAddedRowNumbers(preview.addedRowNumbers);
  }

  const uploadWorkbook = (file: File) =>
    run(
      "workbook",
      async () => {
        const sheets = await readSetupWorkbook(file);
        const analysis = await analyzeSetupWorkbook(toWorkbookSamples(sheets));
        setWorkbook({ fileName: file.name, sheets, source: analysis.source });
        setMappings(analysis.sheets);
        await loadChartPreview(sheets, analysis.sheets);
        if (!analysis.sheets.some((item) => item.kind === "CHART_OF_ACCOUNTS")) {
          toast.error("No Chart of Accounts was found in this workbook. Pick the chart sheet below, or download the template.");
        }
      },
      "Could not read the workbook.",
    );

  function updateMapping(name: string, change: (mapping: WorkbookSheetMapping) => WorkbookSheetMapping) {
    setMappings((current) =>
      current.map((mapping) => {
        if (mapping.name === name) return change(mapping);
        // One sheet per kind: picking a kind for this sheet releases it from the others.
        const next = current.find((item) => item.name === name);
        const nextKind = next ? change(next).kind : null;
        return nextKind && nextKind !== "UNUSED" && mapping.kind === nextKind ? { ...mapping, kind: "UNUSED" } : mapping;
      }),
    );
  }

  /** Rebuilds the preview with new naming and coding for added groups; edits made in the preview are replaced. */
  const applyGroupOptions = (options: ChartGroupOptions) => {
    setGroupOptions(options);
    return run("preview", () => (workbook ? loadChartPreview(workbook.sheets, mappings, options) : Promise.resolve()), "Could not preview the chart.");
  };

  /** Uses a suggested column for the chart sheet, then rebuilds the preview; edits made in the preview are replaced. */
  const applyMappingSuggestion = (suggestion: ChartMappingSuggestion) => {
    const next = mappings.map((mapping) =>
      mapping.kind === "CHART_OF_ACCOUNTS"
        ? {
            ...mapping,
            columns: { ...mapping.columns, [suggestion.field]: suggestion.header },
            values: Object.keys(suggestion.values).length > 0 ? { ...mapping.values, [suggestion.field]: suggestion.values } : mapping.values,
          }
        : mapping,
    );
    setMappings(next);
    return run("preview", () => (workbook ? loadChartPreview(workbook.sheets, next) : Promise.resolve()), "Could not preview the chart.");
  };

  /** Applies a row suggestion the user confirmed; the row is checked again when the chart is saved. */
  function applyChartSuggestion(suggestion: ChartRowSuggestion) {
    Object.entries(suggestion.changes).forEach(([field, value]) => updateChartRow(suggestion.row, field as keyof ChartAccountImportRow, value));
    dismissChartSuggestion(suggestion);
  }

  /** "Apply all": every suggestion that changes something, in row order; hints without a change stay (QA 2026-12-16). */
  function applyAllChartSuggestions() {
    const applicable = chartSuggestions.filter((suggestion) => Object.keys(suggestion.changes).length > 0);
    applicable.forEach((suggestion) =>
      Object.entries(suggestion.changes).forEach(([field, value]) => updateChartRow(suggestion.row, field as keyof ChartAccountImportRow, value)),
    );
    setChartSuggestions((current) => current.filter((item) => !applicable.includes(item)));
  }

  function dismissChartSuggestion(suggestion: ChartRowSuggestion) {
    setChartSuggestions((current) => current.filter((item) => item !== suggestion));
  }

  /**
   * One click for an uploaded chart whose codes break the structured format (QA 2026-12-17): the company switches to typed codes,
   * like choosing them in Module Settings, and only the code format problems leave the preview; edits stay, Save chart checks all again.
   */
  const keepOwnCodes = () =>
    run(
      "codes",
      async () => {
        const { chartOfAccounts } = await fetchModuleSettings(null);
        if (chartOfAccounts.codeMode !== "CUSTOM") await saveChartOfAccountsSettings({ ...chartOfAccounts, codeMode: "CUSTOM" });
        await queryClient.invalidateQueries({ queryKey: ModuleSettingsQueryKeys.all });
        setChartFailures((failures) => failures.filter((failure) => !isCodeFormatFailure(failure)));
        toast.success("Your own account codes are kept. Choose Save chart to check and save the chart.");
      },
      "Could not change the account code format.",
    );

  const refreshChartPreview = () => run("preview", () => (workbook ? loadChartPreview(workbook.sheets, mappings) : Promise.resolve()), "Could not preview the chart.");

  function updateChartRow(rowNumber: number, field: keyof ChartAccountImportRow, value: string) {
    // MAJOR accounts are the five fixed fundamentals (Assets, Liabilities, Equity, Revenue, Expenses): only their code can change, and no new MAJOR.
    const isMajor = chartRows.find((row) => row.rowNumber === rowNumber)?.accountLevel === "MAJOR";
    if ((isMajor && field !== "accountCode") || (field === "accountLevel" && value === "MAJOR")) return;
    setChartRows((rows) => {
      const oldCode = rows.find((row) => row.rowNumber === rowNumber)?.accountCode;
      return rows.map((row) => {
        if (row.rowNumber === rowNumber) return { ...row, [field]: value };
        // A changed code carries its children along.
        if (field === "accountCode" && oldCode && row.parentAccountCode === oldCode) return { ...row, parentAccountCode: value };
        return row;
      });
    });
    setEditedRows((current) => new Set(current).add(rowNumber));
  }

  /** Removes a preview row before the chart is saved; its children move up to its parent so none is lost. */
  function removeChartRow(rowNumber: number) {
    if (chartRows.find((row) => row.rowNumber === rowNumber)?.accountLevel === "MAJOR") return;
    setChartRows((rows) => {
      const removed = rows.find((row) => row.rowNumber === rowNumber);
      return rows
        .filter((row) => row.rowNumber !== rowNumber)
        .map((row) => (removed?.accountCode && row.parentAccountCode === removed.accountCode ? { ...row, parentAccountCode: removed.parentAccountCode } : row));
    });
    setChartFailures((failures) => failures.filter((failure) => failure.row !== rowNumber));
    setChartSuggestions((suggestions) => suggestions.filter((suggestion) => suggestion.row !== rowNumber));
  }

  /** Adds an empty preview row, filled in by the user before the chart is saved. */
  function addChartRow() {
    const rowNumber = Math.max(1, ...chartRows.map((row) => row.rowNumber)) + 1;
    setChartRows((rows) => [...rows, { rowNumber, accountCode: "", accountTitle: "", isPostingAccount: "Yes", status: "ACTIVE" }]);
    setEditedRows((current) => new Set(current).add(rowNumber));
  }

  const saveChart = () =>
    run(
      "chart",
      async () => {
        const response = await importChartOfAccounts(chartRows);
        setEditedRows(new Set());
        if (response.failures.length > 0) {
          setChartFailures(response.failures);
          toast.error(`Nothing was saved. Fix the ${response.failures.length} problem(s) shown in the preview.`);
          return;
        }
        toast.success(`${response.importedCount} accounts saved.`);
        // Account lists cached before the chart existed (their keys carry no company) would leave Default Accounts empty.
        await Promise.all([
          refreshStatus(),
          queryClient.invalidateQueries({ queryKey: ChartOfAccountsScope }),
          queryClient.invalidateQueries({ queryKey: AccountDefaultsQueryKeys.all }),
          queryClient.invalidateQueries({ queryKey: AccountingSetupQueryKeys.postingAccounts(companyId) }),
        ]);
        setStepId("defaultAccounts");
        void saveDraft({ path: OwnSetupPath, stepId: "defaultAccounts", editedRows: [] });
      },
      "Could not save the Chart of Accounts.",
    );

  /** Step upload of the user's own list. A list with more than one page or sheet waits for the user to accept the limits first. */
  async function uploadRecordList(file: File, kind: SetupRecordKind) {
    try {
      const sheets = await readSetupWorkbook(file);
      const [sheet] = sheets;
      if (!sheet || sheet.rows.length === 0) {
        toast.error(`No rows were found in the first sheet of ${file.name}.`);
        return;
      }
      const pending = { fileName: file.name, sheet, sheetCount: sheets.length, kind };
      if (sheet.rows.length > UploadedRecordPageSize || sheets.length > 1) setPendingRecordUpload(pending);
      else await readRecordList(pending);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not read the record list."));
    }
  }

  /** Reads every row in parts of 100. A part that fails stops the upload and says how many rows were read; nothing is cut silently. */
  const readRecordList = ({ fileName, sheet, kind }: PendingRecordUpload) =>
    run(
      "records",
      async () => {
        setPendingRecordUpload(null);
        const items: SetupRecordItem[] = [];
        let read = 0;
        try {
          for (let start = 0; start < sheet.rows.length; start += UploadedRecordPageSize) {
            const rows = sheet.rows.slice(start, start + UploadedRecordPageSize);
            const found = await analyzeSetupRecords(sheet.headers, rows, kind);
            items.push(...toRecordItems(found, `file-${Date.now()}-${start}`, "file"));
            read += rows.length;
          }
        } catch (error) {
          toast.error(
            `Read ${read} of ${sheet.rows.length} rows of ${fileName}; the rest were not read. ${getApiErrorMessage(error, "")} Upload the remaining rows again.`,
          );
        }
        const nextUploaded = [...uploadedRecords, ...items];
        setUploadedRecords(nextUploaded);
        // Uploaded rows are kept in the draft at once, so a reload never loses them.
        void saveDraft({ uploadedRecords: nextUploaded });
        const missing = items.filter((item) => !item.accountId).length;
        if (read === sheet.rows.length) {
          toast.success(
            `${items.length} row(s) read from ${fileName}.${missing > 0 ? ` ${missing} need an account: choose one or untick them.` : ""}`,
          );
        }
      },
      "Could not read the record list.",
    );

  /** An edit by the user; a changed account counts as the user's own choice. */
  const updateRecord = (key: string, change: SetupRecordOverride) =>
    setRecordOverrides((current) => ({ ...current, [key]: { ...current[key], ...change, ...(change.accountId !== undefined ? { accountSource: "manual" } : {}) } }));

  /** Ticks or unticks the given rows; unticked rows stay listed, they are just not created. */
  const selectRecords = (keys: readonly string[], selected: boolean) =>
    setRecordOverrides((current) => ({ ...current, ...Object.fromEntries(keys.map((key) => [key, { ...current[key], selected }])) }));

  /** Skip on a record group step: add none of the group, then go on. */
  function skipGroup(group: StandardRecordGroup) {
    selectRecords(
      recordsOf(group).map((item) => item.key),
      false,
    );
    moveBy(1);
  }

  /** Adds an empty row to the group, ticked; it is created at Finish once it has what its kind needs. */
  function addRecord(group: StandardRecordGroup) {
    const kind = RecordKindByGroup[group];
    const item: SetupRecordItem = { key: `added-${Date.now()}`, kind, name: "", accountId: "", selected: true, source: "added", ...AddedRecordDefaults[kind] };
    const next = [...uploadedRecords, item];
    setUploadedRecords(next);
    void saveDraft({ uploadedRecords: next });
  }

  /** Removes draft rows the user added or uploaded; default and suggested rows can only be unticked. Saved rows stay. */
  function removeRecords(keys: readonly string[]) {
    const next = uploadedRecords.filter((item) => !keys.includes(item.key) || results[item.key]?.status === SetupRowStatus.Saved);
    setUploadedRecords(next);
    void saveDraft({ uploadedRecords: next });
  }

  /** Marks failed optional rows as skipped (or no longer skipped) for the next Finish. */
  const toggleSkip = (key: string, skip: boolean) => setSkipKeys((current) => (skip ? [...new Set([...current, key])] : current.filter((item) => item !== key)));

  const finish = () =>
    run(
      "finish",
      async () => {
        const byKind = (kind: SetupRecordKind) => selectedRecords.filter((item) => item.kind === kind);
        const response = await completeAccountingSetup(
          {
            disbursementTypes: byKind("disbursementTypes").map((item) => ({ key: item.key, name: item.name.trim(), expenseCoaId: item.accountId })),
            collectionTypes: byKind("collectionTypes").map((item) => ({ key: item.key, name: item.name.trim(), revenueCoaId: item.accountId })),
            services: byKind("services").map((item) => ({ key: item.key, name: item.name.trim(), revenueCoaId: item.accountId })),
            cashAdvanceTypes: byKind("cashAdvanceTypes").map((item) => ({ key: item.key, name: item.name.trim(), advanceAccountId: item.accountId })),
            discounts: byKind("discounts").map((item) => ({
              key: item.key,
              name: item.name.trim(),
              description: item.description,
              type: item.discountType ?? "SALES",
              valueType: item.valueType ?? "PERCENTAGE",
              value: item.value ?? 0,
              // No account picked: the Discounts module creates one named after the discount.
              ...(item.accountId ? { chartAccountId: item.accountId } : {}),
            })),
            creditDebitTypes: byKind("creditDebitTypes").map((item) => ({
              key: item.key,
              // Drafts saved before 2026-12-14 hold "Credit" / "Debit".
              memoKind: String(item.memoKind).toUpperCase() === "DEBIT" ? "DEBIT" : "CREDIT",
              name: item.name.trim(),
              description: item.description?.trim() ?? "",
              defaultCoaId: item.accountId,
            })),
            itemCategories: selectedCategoryRoots.map((node) => ({
              key: node.key,
              ...toCategoryPayload(node),
              ...categoryAccounts[node.key],
              approveNewAccounts: approvedCategoryKeys.includes(node.key),
            })),
          },
          skipKeys,
        );
        setResults(response.results);
        if (!response.complete) {
          // Setup stays open: saved rows are kept on the server, the draft stays, and the failed rows show their reasons.
          toast.error(response.message);
          void saveDraft();
          return;
        }
        // Status turns COMPLETE (setupPath null) after Finish; keep the path so the result shows on its step.
        setChosenPath(setupPath);
        setResult(response);
        // The backend cleared the draft on Finish.
        queryClient.removeQueries({ queryKey: AccountingSetupQueryKeys.draft(companyId) });
        setDraftSavedAt(null);
        // The dashboard greets the user with this once; the COMPLETE status then sends the setup page there (AccountingSetupGuard).
        const outcomes = Object.values(response.results);
        sessionStorage.setItem(
          AccountingSetupWelcomeStorageKey,
          JSON.stringify({
            message: response.message,
            saved: outcomes.filter((item) => item.status === SetupRowStatus.Saved).length,
            skipped: outcomes.filter((item) => item.status === SetupRowStatus.Skipped).length,
          }),
        );
        await refreshStatus();
      },
      "Could not finish accounting setup.",
    );

  return {
    status,
    statusQuery,
    /** Status loaded and the saved draft restored (when one can be kept), so the wizard opens on its real step without a jump. */
    ready: Boolean(status) && (!canKeepDraft || draftApplied),
    continueAfterDefaultAccounts,
    result,
    results,
    busy,
    inWizard,
    showOwnSteps,
    showStandardSteps,
    showSteps,
    hasChart,
    currentStepId,
    // Navigation
    goToStepId,
    moveToStep,
    moveBy,
    currentIndex,
    stepIssues,
    setDefaultAccountsLiveMissing,
    cashFundAccountIds,
    canOpenStep,
    goToStep,
    setStepDirty,
    pendingAction,
    requestStartOver: () => setPendingAction({ kind: "startOver" }),
    confirmPendingAction: () => {
      if (pendingAction?.kind === "startOver") {
        void startOver();
        return;
      }
      if (pendingAction) moveToStep(pendingAction.stepId);
      setPendingAction(null);
    },
    cancelPendingAction: () => setPendingAction(null),
    chooseOwnChart: () => {
      setChosenPath(OwnSetupPath);
      setStepId("chart");
      void saveDraft({ path: OwnSetupPath, stepId: "chart" });
    },
    /** Own chart before it is saved: nothing is saved yet, so the user can still pick the standard chart. */
    backToChartChoice: () => {
      setChosenPath(null);
      setStepId(null);
      void saveDraft({ path: null, stepId: null });
    },
    // Draft
    draftSavedAt,
    draftWithoutWorkbook,
    savingDraftAllowed: canKeepDraft && setupPath !== null && !result,
    saveDraftNow: () => void saveDraft({}, false),
    chooseStandardChart,
    // Record steps
    standardRecordGroupsLoading: standardRecordsQuery.isPending,
    standardRecordGroupsError: standardRecordsQuery.error,
    retryStandardRecordGroups: () => void standardRecordsQuery.refetch(),
    usesOwnSuggestions,
    recordsOf,
    groupSummary,
    selectRecords,
    skipGroup,
    addRecord,
    removeRecords,
    canCreate,
    canCreateModule,
    isRowSelected,
    incompleteRecords,
    /** Labels of required accounts still unset; null while loading. */
    missingDefaultAccounts,
    /** Default Accounts roles with their accounts and issues (wizard scope). */
    setupRoles: setupRolesQuery.data ?? [],
    // Chart
    workbook,
    mappings,
    updateMapping,
    uploadWorkbook,
    refreshChartPreview,
    keepOwnCodes,
    codeFormatFailureCount: chartFailures.filter(isCodeFormatFailure).length,
    chartRows,
    chartFailures,
    chartSuggestions,
    mappingSuggestions,
    applyChartSuggestion,
    applyAllChartSuggestions,
    dismissChartSuggestion,
    applyMappingSuggestion,
    editedRows,
    addedRowNumbers,
    groupOptions,
    applyGroupOptions,
    updateChartRow,
    removeChartRow,
    addChartRow,
    saveChart,
    // Defaults
    recommendations,
    recommendationsLoading: recommendationsQuery.isFetching,
    recommendationsError: recommendationsQuery.error,
    suggestedAccountIds,
    refreshStatus,
    /** Refreshes the Default Accounts checks and the account lists after the chart changed. */
    refreshAccounts: () =>
      Promise.all([
        refreshStatus(),
        queryClient.invalidateQueries({ queryKey: AccountDefaultsQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: AccountingSetupQueryKeys.postingAccounts(companyId) }),
      ]),
    // Records
    records,
    selectedRecords,
    postingAccounts,
    postingAccountsLoaded: accountsLoaded,
    refetchPostingAccounts: () => postingAccountsQuery.refetch(),
    updateRecord,
    uploadRecordList,
    pendingRecordUpload,
    confirmRecordUpload: () => (pendingRecordUpload ? void readRecordList(pendingRecordUpload) : undefined),
    cancelRecordUpload: () => setPendingRecordUpload(null),
    // Item categories
    categoryTree: effectiveCategoryTree,
    categoryErrors,
    categorySuggestions: {
      loading: categorySuggestionsQuery.isFetching,
      error: categorySuggestionsQuery.error,
      source: categorySuggestionsQuery.data?.source ?? null,
    },
    selectedCategoryRoots,
    excludedCategoryKeys,
    approvedCategoryKeys,
    categoryAccounts,
    /** Picks an account for one role of a top-level category; an empty id goes back to the account found by title, or a new one. */
    pickCategoryAccount: (key: string, field: ItemCategoryAccountField, accountId: string) =>
      setCategoryAccounts((current) => {
        const picks = { ...current[key] };
        if (accountId) picks[field] = accountId;
        else delete picks[field];
        return { ...current, [key]: picks };
      }),
    renameCategory: (key: string, name: string) => editCategories((tree) => updateCategoryNode(tree, key, (node) => ({ ...node, name }))),
    addCategory: (parentKey: string | null) => {
      const node: SetupItemCategoryNode = { key: `added-cat-${Date.now()}`, name: "", source: "added", children: [] };
      editCategories((tree) => (parentKey ? updateCategoryNode(tree, parentKey, (parent) => ({ ...parent, children: [...parent.children, node] })) : [...tree, node]));
    },
    removeCategory: (key: string) => editCategories((tree) => removeCategoryNode(tree, key)),
    toggleCategoryRoot: (key: string, selected: boolean) =>
      setExcludedCategoryKeys((current) => (selected ? current.filter((item) => item !== key) : [...new Set([...current, key])])),
    approveCategoryAccounts: (keys: readonly string[], approved: boolean) =>
      setApprovedCategoryKeys((current) => (approved ? [...new Set([...current, ...keys])] : current.filter((key) => !keys.includes(key)))),
    uploadCategoryList: (file: File) =>
      run(
        "categories",
        async () => {
          const sheets = await readSetupWorkbook(file);
          const [sheet] = sheets;
          const rows = sheet?.rows.slice(0, UploadedRecordPageSize) ?? [];
          const answer = await suggestItemCategories(sheet?.headers ?? [], rows);
          const added = answer.categories.map(
            (category, index): SetupItemCategoryNode => ({ key: `file-cat-${Date.now()}-${index}`, name: category.name, basedOn: category.basedOn, source: "file", children: [] }),
          );
          editCategories((tree) => [...tree, ...added]);
          const cut = (sheet?.rows.length ?? 0) - rows.length;
          if (cut > 0) toast.error(`Only the first ${rows.length} rows were read; ${cut} more were not. Upload them as another file.`);
          toast.success(`${added.length} categor${added.length === 1 ? "y" : "ies"} added from ${file.name}.`);
        },
        "Could not read the category list.",
      ),
    retryCategorySuggestions: () => void categorySuggestionsQuery.refetch(),
    // Banks and parties
    cashInBankGroupId,
    bankRows,
    setBankRows: (change: (rows: SetupBankRow[]) => SetupBankRow[]) => setBankRows((rows) => change(rows)),
    workbookSheet: (kind: "BANK_ACCOUNTS" | "PARTIES") => {
      const mapping = mappings.find((item) => item.kind === kind);
      const sheet = mapping && workbook?.sheets.find((item) => item.name === mapping.name);
      return mapping && sheet ? { mapping, sheet } : null;
    },
    importedCounts,
    addImported: (kind: "banks" | "parties", count: number) => {
      const next = { ...importedCountsRef.current, [kind]: importedCountsRef.current[kind] + count };
      setCounts(next);
      void saveDraft({ importedCounts: next });
    },
    // Finish
    skipKeys,
    toggleSkip,
    failedKeys,
    finish,
  };
}

export type AccountingSetupWizard = ReturnType<typeof useAccountingSetupWizard>;
