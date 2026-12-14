"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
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
} from "@gr8books/frontend/products/books/services/accounting-setup/AccountingSetupApi";
import { AccountDefaultsQueryKeys, fetchAccountDefaults } from "@gr8books/frontend/products/books/services/financial-setup/account-defaults/AccountDefaultsApi";
import type { AccountDefaultRole } from "@gr8books/frontend/products/books/types/financial-setup/account-defaults/AccountDefaultsTypes";
import { fetchPostingAccountLookupOptions } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsLookupApi";
import {
  AdvancesToEmployeesDisbursementType,
  DefaultChartGroupOptions,
  OwnChartStep,
  StandardChartStep,
  StandardSetupSteps,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import {
  readSetupWorkbook,
  toWorkbookRows,
  toWorkbookSamples,
} from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupWorkbookData";
import { fromAccountingSetupDraft, toAccountingSetupDraft } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupDraftData";
import type {
  AccountingSetupDraft,
  AccountingSetupPath,
  ChartAccountImportFailure,
  ChartAccountImportRow,
  ChartGroupOptions,
  CompleteAccountingSetupResult,
  SetupRecordItem,
  SetupRecordKind,
  SetupRecords,
  StandardRecordGroup,
  WorkbookSheet,
  WorkbookSheetMapping,
} from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

type RecordOverride = Partial<Pick<SetupRecordItem, "name" | "accountId" | "selected">>;

const accountIdOf = (kind: SetupRecordKind, record: SetupRecords[SetupRecordKind][number]) =>
  kind === "disbursementTypes" ? (record as SetupRecords["disbursementTypes"][number]).expenseCoaId : (record as SetupRecords["services"][number]).revenueCoaId;

function toRecordItems(records: SetupRecords, prefix: string, fromFile: boolean): SetupRecordItem[] {
  return (Object.keys(records) as SetupRecordKind[]).flatMap((kind) =>
    records[kind].map((record, index) => ({ key: `${prefix}:${kind}:${index}`, kind, name: record.name, accountId: accountIdOf(kind, record), selected: true, fromFile })),
  );
}

export function useAccountingSetupWizard() {
  const queryClient = useQueryClient();
  const companyId = useAppStore((state) => state.activeCompanyId);
  const statusQuery = useAccountingSetupStatus();
  const status = statusQuery.data;
  const [chosenPath, setChosenPath] = useState<AccountingSetupPath | null>(null);
  const [step, setStep] = useState<number | null>(null);
  // Standard chart: record groups the user unticked on the review step.
  const [excludedGroups, setExcludedGroups] = useState<StandardRecordGroup[]>([]);
  // Standard chart: record names the user unticked inside a group.
  const [excludedRecords, setExcludedRecords] = useState<AccountingSetupDraft["excludedRecords"]>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<CompleteAccountingSetupResult | null>(null);

  // Workbook: kept in memory for the chart, bank and party steps.
  const [workbook, setWorkbook] = useState<{ fileName: string; sheets: WorkbookSheet[]; source: "AI" | "HEADERS" } | null>(null);
  const [mappings, setMappings] = useState<WorkbookSheetMapping[]>([]);
  const [chartRows, setChartRows] = useState<ChartAccountImportRow[]>([]);
  const [chartFailures, setChartFailures] = useState<ChartAccountImportFailure[]>([]);
  const [editedRows, setEditedRows] = useState<Set<number>>(new Set());
  const [addedRowNumbers, setAddedRowNumbers] = useState<number[]>([]);
  const [groupOptions, setGroupOptions] = useState<ChartGroupOptions>(DefaultChartGroupOptions);

  // Records: AI suggestions plus rows from the user's own lists, with the user's edits on top.
  const [uploadedRecords, setUploadedRecords] = useState<SetupRecordItem[]>([]);
  const [recordOverrides, setRecordOverrides] = useState<Record<string, RecordOverride>>({});
  const [importedCounts, setImportedCounts] = useState({ banks: 0, parties: 0 });

  // Setup stays IN_PROGRESS until Finish; a reload resumes the chosen path. A chart saved before the path was stored counts as an own chart.
  const setupPath = chosenPath ?? status?.setupPath ?? (status?.status === "IN_PROGRESS" ? "OWN" : null);
  const inWizard = chosenPath !== null || step !== null;
  const showOwnSteps = setupPath === "OWN";
  const showStandardSteps = setupPath === "STANDARD";
  // A company that already has accounts (uploaded earlier) continues at Default Accounts.
  const currentStep =
    step ?? (showStandardSteps ? StandardChartStep.defaultAccounts : status?.status === "IN_PROGRESS" ? OwnChartStep.defaultAccounts : OwnChartStep.chart);
  const hasChart = (status?.chartAccountCount ?? 0) > 0;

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
    // Only before the user has moved; a draft is never applied over newer work.
    const draft = chosenPath === null && step === null ? fromAccountingSetupDraft(draftQuery.data?.draft) : null;
    // A saved chart fixes the path; without one, only the own chart's upload can be resumed.
    const path = status.setupPath ?? (hasChart ? null : draft?.path === "OWN" ? "OWN" : null);
    if (draft && path) {
      const lastStep = path === "STANDARD" ? StandardChartStep.review : OwnChartStep.review;
      const resumeStep = path === "OWN" && !hasChart ? OwnChartStep.chart : draft.step;
      setChosenPath(path);
      setStep(resumeStep === null || resumeStep > lastStep || (path === "OWN" && hasChart && resumeStep === OwnChartStep.chart) ? null : resumeStep);
      if (draft.workbook?.sheets) setWorkbook({ fileName: draft.workbook.fileName, source: draft.workbook.source, sheets: draft.workbook.sheets });
      setDraftWithoutWorkbook(Boolean(draft.workbook && !draft.workbook.sheets));
      setMappings(draft.mappings);
      setChartRows(draft.chartRows);
      setChartFailures(draft.chartFailures);
      setEditedRows(new Set(draft.editedRows));
      setAddedRowNumbers(draft.addedRowNumbers);
      if (draft.groupOptions) setGroupOptions(draft.groupOptions);
      setUploadedRecords(draft.uploadedRecords);
      setRecordOverrides(draft.recordOverrides);
      setImportedCounts(draft.importedCounts);
      setExcludedGroups(draft.excludedGroups);
      setExcludedRecords(draft.excludedRecords);
      setDraftSavedAt(draftQuery.data?.savedAt ?? null);
    }
  }

  /** The draft as it would be with the given changes applied (state updates are not visible until the next render). */
  function buildDraft(changes: Partial<AccountingSetupDraft> = {}) {
    return toAccountingSetupDraft({
      path: setupPath,
      step: currentStep,
      workbook: workbook ? { fileName: workbook.fileName, source: workbook.source, sheets: workbook.sheets } : null,
      mappings,
      chartRows,
      chartFailures,
      editedRows: [...editedRows],
      addedRowNumbers,
      groupOptions,
      uploadedRecords,
      recordOverrides,
      importedCounts,
      excludedGroups,
      excludedRecords,
      ...changes,
    });
  }

  /** Saves the draft. Silent saves (on step changes) never interrupt the user; a failed one is retried on the next. */
  async function saveDraft(changes: Partial<AccountingSetupDraft> = {}, silent = true) {
    if (!canKeepDraft) return;
    try {
      const saved = await saveAccountingSetupDraft(buildDraft(changes));
      setDraftSavedAt(saved.savedAt);
      if (!silent) toast.success("Draft saved.");
    } catch (error) {
      if (!silent) toast.error(getApiErrorMessage(error, "Could not save the draft."));
    }
  }

  const standardRecordsQuery = useQuery({
    queryKey: AccountingSetupQueryKeys.standardRecords(companyId),
    queryFn: fetchStandardRecordGroups,
    enabled: showStandardSteps,
    staleTime: Infinity,
  });
  // Required accounts still unset; shown on the stepper and the review step.
  const showSteps = showOwnSteps || showStandardSteps;
  const setupRolesQuery = useQuery({
    queryKey: AccountDefaultsQueryKeys.scope("setup"),
    queryFn: () => fetchAccountDefaults("setup"),
    enabled: showSteps && hasChart,
  });
  const missingRequired = (roles: AccountDefaultRole[] | undefined) =>
    roles?.filter((role) => role.required && (!role.account || role.issue)).map((role) => role.label) ?? null;
  const missingDefaultAccounts = missingRequired(setupRolesQuery.data);
  const missingIssue = (labels: string[] | null) => (labels && labels.length > 0 ? `${labels.length} required account(s) missing` : null);

  // Stepper: index 0 is "Choose a chart"; a path's steps follow it.
  const stepperIndex = showSteps ? currentStep + 1 : 0;
  const stepIssues: (string | null)[] = showStandardSteps
    ? StandardSetupSteps.map((_, index) => (index === StandardChartStep.defaultAccounts + 1 ? missingIssue(missingDefaultAccounts) : null))
    : [null, hasChart ? null : "Chart not saved yet", missingIssue(missingDefaultAccounts), null, null, null, null];

  /** Any step opens from the stepper, except the own chart's upload once the chart is saved and its later steps before it is. */
  function canOpenStep(index: number) {
    if (index === stepperIndex || !showSteps) return false;
    // Back to the chart choice; with a saved chart this starts over (refused once setup is finished).
    if (index === 0) return status?.status !== "COMPLETE";
    if (showStandardSteps) return true;
    return index - 1 === OwnChartStep.chart ? !hasChart : hasChart;
  }

  // A Default Accounts form with unsaved changes asks before the stepper leaves it.
  const [isStepDirty, setStepDirty] = useState(false);
  const [pendingStepIndex, setPendingStepIndex] = useState<number | null>(null);
  function openStep(index: number, keepDraft = true) {
    setStepDirty(false);
    if (index === 0) {
      setChosenPath(null);
      setStep(null);
    } else {
      setStep(index - 1);
    }
    if (keepDraft) void saveDraft(index === 0 ? { path: null, step: null } : { step: index - 1 });
  }
  // Going back to the chart choice with a saved chart deletes it, so it always asks first.
  const isStartOver = pendingStepIndex === 0 && hasChart;
  function goToStep(index: number) {
    if (!canOpenStep(index)) return;
    if (isStepDirty || (index === 0 && hasChart)) setPendingStepIndex(index);
    else openStep(index);
  }

  const startOver = () =>
    run(
      "reset",
      async () => {
        await resetAccountingSetup();
        setWorkbook(null);
        setMappings([]);
        setChartRows([]);
        setChartFailures([]);
        setEditedRows(new Set());
        setAddedRowNumbers([]);
        setUploadedRecords([]);
        setRecordOverrides({});
        setImportedCounts({ banks: 0, parties: 0 });
        setExcludedGroups([]);
        setExcludedRecords({});
        queryClient.removeQueries({ queryKey: AccountingSetupQueryKeys.recommendations(companyId) });
        // The backend cleared the draft with the chart.
        queryClient.removeQueries({ queryKey: AccountingSetupQueryKeys.draft(companyId) });
        setDraftSavedAt(null);
        setDraftWithoutWorkbook(false);
        await Promise.all([refreshStatus(), queryClient.invalidateQueries({ queryKey: AccountDefaultsQueryKeys.all })]);
        openStep(0, false);
        toast.success("The saved chart was removed. Choose a chart to start again.");
      },
      "Could not start over.",
    ).finally(() => setPendingStepIndex(null));
  /** Moves to a step directly (Back, Save and continue); the step being left has nothing unsaved. */
  const moveToStep = (next: number) => {
    setStepDirty(false);
    setStep(next);
    void saveDraft({ step: next });
  };

  const standardRecordGroups = standardRecordsQuery.data ?? [];
  const recordNamesOf = (group: StandardRecordGroup) => standardRecordGroups.find((item) => item.group === group)?.names ?? [];
  /** Names the group will create: none when the group is unticked, else all but the unticked ones. */
  const selectedRecordNames = (group: StandardRecordGroup) =>
    excludedGroups.includes(group) ? [] : recordNamesOf(group).filter((name) => !excludedRecords[group]?.includes(name));
  // A group with every record unticked is left out like an unticked group.
  const selectedGroups = standardRecordGroups.map((item) => item.group).filter((group) => selectedRecordNames(group).length > 0);
  /** Advances To Employees stays while Cash Advance Types are ticked: they take its account. */
  const isLockedRecord = (group: StandardRecordGroup, name: string) =>
    group === "DISBURSEMENT_TYPES" && name === AdvancesToEmployeesDisbursementType && selectedGroups.includes("CASH_ADVANCE_TYPES");

  /** Ticking Cash Advance Types brings back Disbursement Types (all of it if it was unticked) or at least Advances To Employees. */
  function keepAdvanceAccount() {
    const wholeGroup = excludedGroups.includes("DISBURSEMENT_TYPES");
    setExcludedGroups((current) => current.filter((item) => item !== "DISBURSEMENT_TYPES"));
    setExcludedRecords((current) => ({
      ...current,
      DISBURSEMENT_TYPES: wholeGroup ? [] : current.DISBURSEMENT_TYPES?.filter((name) => name !== AdvancesToEmployeesDisbursementType),
    }));
  }

  /** Ticking a group selects all of its records; unticking Disbursement Types also unticks Cash Advance Types. */
  function toggleGroup(group: StandardRecordGroup, selected: boolean) {
    if (selected) {
      setExcludedGroups((current) => current.filter((item) => item !== group));
      setExcludedRecords((current) => ({ ...current, [group]: [] }));
      if (group === "CASH_ADVANCE_TYPES") keepAdvanceAccount();
      return;
    }
    const linked: StandardRecordGroup[] = group === "DISBURSEMENT_TYPES" ? [group, "CASH_ADVANCE_TYPES"] : [group];
    setExcludedGroups((current) => [...new Set([...current, ...linked])]);
  }

  function toggleRecord(group: StandardRecordGroup, name: string, selected: boolean) {
    const groupOff = excludedGroups.includes(group);
    if ((!selected && (groupOff || isLockedRecord(group, name))) || (selected && !groupOff && !excludedRecords[group]?.includes(name))) return;
    // Ticking one record of an unticked group selects only that record.
    const unticked = groupOff ? recordNamesOf(group) : (excludedRecords[group] ?? []);
    if (groupOff) setExcludedGroups((current) => current.filter((item) => item !== group));
    setExcludedRecords((current) => ({ ...current, [group]: selected ? unticked.filter((item) => item !== name) : [...unticked, name] }));
    if (selected && group === "CASH_ADVANCE_TYPES") keepAdvanceAccount();
  }

  const recommendationsQuery = useQuery({
    queryKey: AccountingSetupQueryKeys.recommendations(companyId),
    queryFn: fetchAccountingSetupRecommendations,
    enabled: showOwnSteps && currentStep >= OwnChartStep.defaultAccounts && hasChart,
    staleTime: Infinity,
  });
  const recommendations = recommendationsQuery.data;
  const postingAccountsQuery = useQuery({
    queryKey: ["accounting-setup", "posting-accounts", companyId],
    queryFn: () => fetchPostingAccountLookupOptions(),
    enabled: showOwnSteps && currentStep >= OwnChartStep.records && hasChart,
  });
  const suggestedAccountIds = useMemo(
    () => Object.fromEntries((recommendations?.mappings ?? []).map((mapping) => [`${mapping.moduleCode}:${mapping.accountRole}`, mapping.chartAccountId])),
    [recommendations],
  );

  const records = useMemo(
    () =>
      [...(recommendations ? toRecordItems(recommendations.records, "ai", false) : []), ...uploadedRecords].map((item) => ({
        ...item,
        ...recordOverrides[item.key],
      })),
    [recommendations, uploadedRecords, recordOverrides],
  );
  const selectedRecords = records.filter((item) => item.selected && item.name.trim() && item.accountId);

  const [bankSheet, partySheet] = useMemo(
    () =>
      (["BANK_ACCOUNTS", "PARTIES"] as const).map((kind) => {
        const mapping = mappings.find((item) => item.kind === kind);
        const sheet = mapping && workbook?.sheets.find((item) => item.name === mapping.name);
        return mapping && sheet ? { mapping, sheet } : null;
      }),
    [mappings, workbook],
  );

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

  const chooseStandardChart = () =>
    run(
      "standard",
      async () => {
        await applyStandardChartOfAccounts();
        await Promise.all([refreshStatus(), queryClient.invalidateQueries({ queryKey: AccountDefaultsQueryKeys.all })]);
        toast.success("Standard Chart of Accounts created. Review its default accounts next.");
        setChosenPath("STANDARD");
        setStep(StandardChartStep.defaultAccounts);
        void saveDraft({ path: "STANDARD", step: StandardChartStep.defaultAccounts });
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
      setAddedRowNumbers([]);
      return;
    }
    const preview = await previewChartWorkbook(toWorkbookRows(sheet), mapping, groups);
    setChartRows(preview.rows);
    setChartFailures(preview.failures);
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

  const refreshChartPreview = () => run("preview", () => (workbook ? loadChartPreview(workbook.sheets, mappings) : Promise.resolve()), "Could not preview the chart.");

  function updateChartRow(rowNumber: number, field: keyof ChartAccountImportRow, value: string) {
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
        await refreshStatus();
        setStep(OwnChartStep.defaultAccounts);
        void saveDraft({ path: "OWN", step: OwnChartStep.defaultAccounts, editedRows: [] });
      },
      "Could not save the Chart of Accounts.",
    );

  const uploadRecordList = (file: File) =>
    run(
      "records",
      async () => {
        const [sheet] = await readSetupWorkbook(file);
        const found = await analyzeSetupRecords(sheet.headers, sheet.rows.slice(0, 100));
        const items = toRecordItems(found, `file-${Date.now()}`, true);
        setUploadedRecords((current) => [...current, ...items]);
        toast.success(items.length > 0 ? `${items.length} record(s) found in ${file.name}.` : `No records with a matching account were found in ${file.name}.`);
        if (sheet.rows.length > 100) toast.error(`Only the first 100 of ${sheet.rows.length} rows were read. Upload the rest as another file.`);
      },
      "Could not read the record list.",
    );

  const updateRecord = (key: string, change: RecordOverride) => setRecordOverrides((current) => ({ ...current, [key]: { ...current[key], ...change } }));

  const finish = () =>
    run(
      "finish",
      async () => {
        // The standard chart's records come from the ticked groups; an own chart sends its reviewed records.
        const byKind = (kind: SetupRecordKind) => (showStandardSteps ? [] : selectedRecords.filter((item) => item.kind === kind));
        const response = await completeAccountingSetup(
          {
            disbursementTypes: byKind("disbursementTypes").map((item) => ({ name: item.name.trim(), expenseCoaId: item.accountId })),
            collectionTypes: byKind("collectionTypes").map((item) => ({ name: item.name.trim(), revenueCoaId: item.accountId })),
            services: byKind("services").map((item) => ({ name: item.name.trim(), revenueCoaId: item.accountId })),
          },
          showStandardSteps ? selectedGroups : [],
          // Names no longer in a group (an old draft) are dropped rather than refused.
          showStandardSteps
            ? selectedGroups.flatMap((group) => (excludedRecords[group] ?? []).filter((name) => recordNamesOf(group).includes(name)).map((name) => ({ group, name })))
            : [],
        );
        // Status turns COMPLETE (setupPath null) after Finish; keep the path so the result shows on its step.
        setChosenPath(setupPath);
        setResult(response);
        // The backend cleared the draft on Finish.
        queryClient.removeQueries({ queryKey: AccountingSetupQueryKeys.draft(companyId) });
        setDraftSavedAt(null);
        toast.success(response.message);
        await refreshStatus();
      },
      "Could not finish accounting setup.",
    );

  return {
    status,
    statusQuery,
    result,
    busy,
    inWizard,
    showOwnSteps,
    showStandardSteps,
    currentStep,
    setStep: moveToStep,
    // Stepper navigation and validation
    stepperIndex,
    stepIssues,
    canOpenStep,
    goToStep,
    setStepDirty,
    pendingStepIndex,
    isStartOver,
    confirmLeaveStep: () => {
      if (isStartOver) {
        void startOver();
        return;
      }
      if (pendingStepIndex !== null) openStep(pendingStepIndex);
      setPendingStepIndex(null);
    },
    cancelLeaveStep: () => setPendingStepIndex(null),
    chooseOwnChart: () => {
      setChosenPath("OWN");
      void saveDraft({ path: "OWN", step: OwnChartStep.chart });
    },
    // Draft
    draftSavedAt,
    draftWithoutWorkbook,
    savingDraftAllowed: canKeepDraft && setupPath !== null && !result,
    saveDraftNow: () => void saveDraft({}, false),
    /** Upload step only: nothing is saved yet, so the user can still pick the standard chart. */
    backToChartChoice: () => openStep(0),
    chooseStandardChart,
    // Standard chart records
    standardRecordGroups,
    standardRecordGroupsLoading: standardRecordsQuery.isPending,
    standardRecordGroupsError: standardRecordsQuery.error,
    retryStandardRecordGroups: () => void standardRecordsQuery.refetch(),
    selectedGroups,
    toggleGroup,
    toggleRecord,
    selectedRecordNames,
    isLockedRecord,
    /** Labels of required accounts still unset; null while loading. */
    missingDefaultAccounts,
    // Chart
    workbook,
    mappings,
    updateMapping,
    uploadWorkbook,
    refreshChartPreview,
    chartRows,
    chartFailures,
    editedRows,
    addedRowNumbers,
    groupOptions,
    applyGroupOptions,
    updateChartRow,
    saveChart,
    // Defaults
    recommendations,
    recommendationsLoading: recommendationsQuery.isFetching,
    suggestedAccountIds,
    refreshStatus,
    // Records
    records,
    selectedRecords,
    postingAccounts: postingAccountsQuery.data ?? [],
    updateRecord,
    uploadRecordList,
    // Banks and parties
    bankSheet,
    partySheet,
    importedCounts,
    addImported: (kind: "banks" | "parties", count: number) => {
      const next = { ...importedCounts, [kind]: importedCounts[kind] + count };
      setImportedCounts(next);
      void saveDraft({ importedCounts: next });
    },
    finish,
  };
}

export type AccountingSetupWizard = ReturnType<typeof useAccountingSetupWizard>;
