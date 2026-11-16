"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { ModuleInfoTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleInfoTooltip";
import { EmployeeCashAdvanceLimitsTable } from "@gr8books/frontend/products/books/ui/system-administration/module-settings/EmployeeCashAdvanceLimitsTable";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { EmptyAmountRange } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import { ModuleTableSyncStatus } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableSyncStatus";
import {
  CashAdvanceLimitSourceOptions,
  CashAdvanceTypeTablePaginationStorageKey,
  ModuleSettingsChoiceInputClassName,
  ModuleSettingsChoiceLabelClassName,
} from "@gr8books/frontend/products/books/constants/system-administration/module-settings/ModuleSettingsConstants";
import { useCashAdvanceTypesTable } from "@gr8books/frontend/products/books/hooks/system-administration/module-settings/useCashAdvanceTypesTable";
import { CashAdvanceTypeTableRow } from "@gr8books/frontend/products/books/ui/system-administration/module-settings/CashAdvanceTypeTableRow";
import { TermsMaintenanceQuickAddDialog } from "@gr8books/frontend/products/books/ui/financial-maintenance/terms-maintenance/TermsMaintenanceQuickAddDialog";
import { FormField, ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { formatMoneyNumberDisplayValue, formatMoneyNumberInput, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { isWholeNumberText, preventNonWholeNumberInput, preventNonWholeNumberPaste } from "@gr8books/frontend/shared/utils/number.util";
import { validateCashAdvanceSettingsNumbers } from "@gr8books/frontend/products/books/validations/system-administration/module-settings/ModuleSettingsValidation";
import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermDropdownOptions";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { ModuleSettingsQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsQueryKeys";
import { CashAdvanceRefundDocumentOptions } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import {
  fetchCashAdvanceTypes,
  fetchEmployeeCashAdvanceLimits,
  fetchModuleSettings,
  saveCashAdvanceSettings,
  saveCashAdvanceType,
  saveEmployeeCashAdvanceLimit,
  setCashAdvanceTypeStatus,
  type CashAdvanceSettings,
  type CashAdvanceType,
  type EmployeeCashAdvanceLimit,
  type ModuleSettingsData,
} from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";

const tabs = ["Cash Advance Types", "Limits", "Controls", "Liquidation", "Settlement", "Approval & Notifications"] as const;
type Tab = (typeof tabs)[number];
type TypeDraft = Pick<CashAdvanceType, "name" | "description" | "liquidationTermId" | "liquidationTermName" | "limit" | "status"> & {
  id?: string;
};
const blankType: TypeDraft = {
  name: "",
  description: "",
  liquidationTermId: null,
  liquidationTermName: null,
  limit: null,
  status: "ACTIVE",
};
const defaults: Partial<CashAdvanceSettings> = {
  approvalAmountEnabled: false,
  autoCloseEnabled: true,
  journalVoucherReleaseMode: "COMBINED",
  dueOffset: 24,
  dueOffsetUnit: "HOURS",
  defaultLiquidationDueDays: 7,
  defaultDueDateBasis: "CASH_RELEASE",
  allowLiquidationTermOverride: false,
  defaultLimit: null,
  limitSource: "TYPE",
  allowPartyLimitOverride: true,
  allowConcurrentRequests: false,
  requestPolicy: "WITHIN_LIMIT",
  allowPartialReturns: true,
  allowExcessReimbursement: true,
  allowMultipleLiquidationJvs: true,
  allowMultipleRefundDestinations: false,
  allowedRefundDocumentTypes: ["AR"],
  autoSalaryDeduction: false,
  reminderEnabled: false,
  reminderDaysBefore: 2,
  overdueAlertsEnabled: false,
  useBusinessHours: false,
};
const field =
  "w-full min-w-0 rounded-md border border-darknavy/25 bg-white px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none";
const card = "min-w-0 rounded-lg border border-darknavy/15 bg-white p-3 sm:p-5";

export function ModuleSettingsPage() {
  const queryClient = useQueryClient();
  const [data, setData] = useState<ModuleSettingsData | null>(null);
  const [settings, setSettings] = useState<CashAdvanceSettings | null>(null);
  const [types, setTypes] = useState<CashAdvanceType[]>([]);
  const [employees, setEmployees] = useState<EmployeeCashAdvanceLimit[]>([]);
  const [selectedCode, setSelectedCode] = useState("CA");
  const [searchTerm, setSearchTerm] = useState("");
  const [typeSearch, setTypeSearch] = useState("");
  const [typeStatus, setTypeStatus] = useState("");
  const [typeAmountRange, setTypeAmountRange] = useState(EmptyAmountRange);
  const [isTermDialogOpen, setIsTermDialogOpen] = useState(false);
  const [pendingStatusType, setPendingStatusType] = useState<CashAdvanceType | null>(null);
  const [refreshingTypes, setRefreshingTypes] = useState(false);
  const [limitText, setLimitText] = useState("");
  const [tab, setTab] = useState<Tab>("Cash Advance Types");
  const [branchId, setBranchId] = useState<number | null>(null);
  const [draftType, setDraftType] = useState<TypeDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const termDropdown = useTermDropdownOptions();
  const typeTable = useCashAdvanceTypesTable(types, typeSearch, typeStatus, typeAmountRange);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([fetchModuleSettings(branchId), fetchCashAdvanceTypes(), fetchEmployeeCashAdvanceLimits()])
      .then(([result, typeRows, employeeRows]) => {
        if (!active) return;
        setData(result);
        setSettings(result.cashAdvance);
        setTypes(typeRows);
        setEmployees(employeeRows);
        setError("");
        setSelectedCode((code) => (result.modules.some((module) => module.code === code) ? code : (result.modules[0]?.code ?? "")));
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load module settings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [branchId]);

  function update<Key extends keyof CashAdvanceSettings>(key: Key, value: CashAdvanceSettings[Key]) {
    setSettings((current) => (current ? { ...current, [key]: value } : current));
  }

  async function save() {
    if (!settings || !data) return;
    if (!settings.allowedRefundDocumentTypes.length) return toast.error("Select at least one receipt module.");
    const numericError = validateCashAdvanceSettingsNumbers(settings);
    if (numericError) return toast.error(numericError);
    setSaving(true);
    try {
      const saved = await saveCashAdvanceSettings(settings, branchId);
      setData({ ...data, cashAdvance: saved });
      setSettings(saved);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ModuleSettingsQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all }),
      ]);
      toast.success("Cash Advance settings saved.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  async function saveType() {
    if (!draftType) return;
    if (!draftType.name.trim()) return toast.error("Enter a Cash Advance Type name.");
    if (draftType.limit !== null && (!Number.isFinite(draftType.limit) || draftType.limit < 0))
      return toast.error("Enter a valid Cash Advance limit.");
    setSaving(true);
    try {
      const savedType = await saveCashAdvanceType(
        {
          name: draftType.name,
          description: draftType.description,
          liquidationTermId: draftType.liquidationTermId,
          limit: draftType.limit,
        },
        draftType.id,
      );
      if (savedType.status !== draftType.status) await setCashAdvanceTypeStatus(savedType.id, draftType.status);
      setTypes(await fetchCashAdvanceTypes());
      setDraftType(null);
      toast.success("Cash Advance Type saved.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save Cash Advance Type.");
    } finally {
      setSaving(false);
    }
  }

  async function refreshTypes() {
    setRefreshingTypes(true);
    try {
      setTypes(await fetchCashAdvanceTypes());
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not refresh Cash Advance Types.");
    } finally {
      setRefreshingTypes(false);
    }
  }

  function openType(row?: CashAdvanceType) {
    setDraftType(row ? { ...row } : { ...blankType });
    setLimitText(row?.limit == null ? "" : formatMoneyNumberDisplayValue(row.limit));
  }

  async function toggleType(row: CashAdvanceType) {
    try {
      await setCashAdvanceTypeStatus(row.id, row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE");
      setTypes(await fetchCashAdvanceTypes());
      setPendingStatusType(null);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not update status.");
    }
  }

  async function updateEmployee(row: EmployeeCashAdvanceLimit, limit: number | null) {
    try {
      const saved = await saveEmployeeCashAdvanceLimit(row.id, limit);
      setEmployees((current) => current.map((item) => (item.id === saved.id ? saved : item)));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: PartyManagementQueryKeys.all() }),
        queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all }),
      ]);
      toast.success(`${row.name}'s Cash Advance limit saved.`);
      return true;
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save employee limit.");
      return false;
    }
  }

  if (loading) return <div className="p-6">Loading module settings...</div>;
  if (error || !data || !settings) return <div className="p-6">{error || "Could not load module settings."}</div>;
  const selected = data.modules.find((module) => module.code === selectedCode);
  const visibleModules = data.modules.filter((module) =>
    `${module.name} ${module.code}`.toLowerCase().includes(searchTerm.trim().toLowerCase()),
  );
  const dirty = JSON.stringify(settings) !== JSON.stringify(data.cashAdvance);

  return (
    <section className="grid min-h-0 min-w-0 gap-3 text-darknavy">
      <ModuleHeader variant="panel" title="Module Settings" titleAs="h1" description="Configure rules for each module." />
      <div className="grid min-h-0 min-w-0 grid-cols-1 items-stretch gap-3 xl:h-[38rem] xl:grid-cols-[240px_minmax(0,1fr)] xl:overflow-hidden">
        <nav
          className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border border-darknavy/10 bg-white xl:contain-[size]"
          aria-label="Available modules"
        >
          <div className="grid gap-3 p-4 xl:hidden">
            <div>
              <h2 className="text-sm font-semibold">Available modules</h2>
              <p className="mt-1 text-xs text-darknavy/55">Choose a module to configure.</p>
            </div>
            <AppAdvancedDropdown
              className="w-full min-w-0"
              isClearable={false}
              options={data.modules.map((module) => ({ name: module.name, value: module.code }))}
              placeholder="Select module"
              searchPlaceholder="Search module"
              emptyMessage="No modules match your search."
              value={selectedCode}
              onChange={(value) => {
                if (typeof value === "string" && value) setSelectedCode(value);
              }}
            />
          </div>
          <div className="hidden shrink-0 border-b border-darknavy/10 p-3 xl:block">
            <div className="mb-2 flex items-center justify-between gap-2 px-1">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-darknavy/70">Available modules</h2>
              <span className="text-xs tabular-nums text-darknavy/50">{data.modules.length}</span>
            </div>
            <label className="flex items-center gap-2 border border-darknavy/70 bg-white px-3 focus-within:border-darknavy">
              <Search className="h-4 w-4 shrink-0 text-darknavy/60" aria-hidden="true" />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search modules"
                aria-label="Search modules"
                className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
            </label>
          </div>
          <div className="hidden min-h-0 flex-1 overflow-y-auto p-2 xl:block">
            {visibleModules.map((module) => (
              <button
                key={module.code}
                type="button"
                onClick={() => setSelectedCode(module.code)}
                aria-current={selectedCode === module.code ? "true" : undefined}
                className={`mb-0.5 w-full px-3 py-2.5 text-left text-sm ${selectedCode === module.code ? "bg-darknavy font-semibold text-white" : "hover:bg-darknavy/5"}`}
              >
                {module.name}
              </button>
            ))}
            {visibleModules.length === 0 && <p className="px-3 py-4 text-sm text-darknavy/60">No modules match your search.</p>}
          </div>
        </nav>
        <main className="min-h-0 min-w-0 space-y-3 rounded-lg border border-darknavy/10 bg-white p-3 sm:p-4 xl:overflow-y-auto">
          {selectedCode !== "CA" ? (
            <div className={card}>
              <h2 className="text-lg font-semibold">{selected?.name}</h2>
              <p className="text-sm text-darknavy/60">No settings are available for this module yet.</p>
            </div>
          ) : (
            <>
              <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold">Cash Advance Settings</h2>
                  <p className="text-sm text-darknavy/60">Configure types, limits, controls, and settlement policies.</p>
                </div>
                <label className="grid w-full min-w-0 gap-1 text-sm font-medium sm:w-auto sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-3">
                  <span className="whitespace-nowrap">Branch Scope:</span>
                  <select
                    className={`${field} sm:w-48`}
                    value={branchId ?? ""}
                    onChange={(event) => setBranchId(event.target.value ? Number(event.target.value) : null)}
                  >
                    <option value="">Company default</option>
                    {data.branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Cash Advance settings">
                {tabs.map((item) => (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={tab === item}
                    onClick={() => setTab(item)}
                    className={`rounded-md border px-3 py-2 text-sm sm:px-4 ${tab === item ? "border-darknavy bg-darknavy text-white" : "border-darknavy/20 bg-white hover:bg-darknavy/5"}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div role="tabpanel" className="grid min-w-0 gap-3">
                {tab === "Cash Advance Types" && (
                  <>
                    <div className={card}>
                      <div className="mb-4 flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="[&>div]:justify-start [&>div]:gap-3 [&>div]:border-0 [&>div]:p-0">
                            <ModuleTableSyncStatus tableTitle="Cash Advance Type Maintenance" isSyncing={refreshingTypes} />
                          </div>
                          <p className="text-sm text-darknavy/60">Company-wide types and liquidation rules.</p>
                        </div>
                        <button
                          type="button"
                          className={`${moduleHeaderActionClassNames.primary} w-full sm:w-auto`}
                          onClick={() => openType()}
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          Add Cash Advance Type
                        </button>
                      </div>
                      <ModuleTable
                        table={typeTable}
                        density="compact"
                        variant="embedded"
                        minWidthClassName="min-w-[48rem]"
                        useColumnSizing
                        maxHeightClassName="max-h-80"
                        paginationStorageKey={CashAdvanceTypeTablePaginationStorageKey}
                        toolbar={
                          <ModuleTableToolbar className="@container min-w-0 !grid-cols-1 !gap-2 !p-3 sm:!gap-2 sm:!p-3">
                            <div className="grid min-w-0 grid-cols-1 gap-2 @min-[28rem]:grid-cols-2 @min-[44rem]:grid-cols-[minmax(14rem,1.4fr)_minmax(10rem,1fr)_minmax(8rem,0.8fr)_auto]">
                              <div className="@min-[28rem]:col-span-2 @min-[44rem]:col-span-1">
                                <ModuleTableSearch
                                  label="Search Cash Advance Types"
                                  placeholder="Search name"
                                  value={typeSearch}
                                  onChange={setTypeSearch}
                                />
                              </div>
                              <AmountRangePicker label="Amount Range" value={typeAmountRange} onChange={setTypeAmountRange} />
                              <ModuleTableFilterSelect
                                label="Status"
                                value={typeStatus}
                                onChange={setTypeStatus}
                                options={[
                                  { label: "All", value: "" },
                                  { label: "Active", value: "ACTIVE" },
                                  { label: "Inactive", value: "INACTIVE" },
                                ]}
                              />
                              <div className="grid w-full grid-cols-2 gap-2 @min-[28rem]:w-[7rem] @min-[28rem]:self-end">
                                <ModuleTableColumnVisibilityButton table={typeTable} />
                                <ModuleTableResetButton className="px-2" isRefreshing={refreshingTypes} onClick={() => void refreshTypes()}>
                                  <span className="sr-only">Refresh</span>
                                </ModuleTableResetButton>
                              </div>
                            </div>
                          </ModuleTableToolbar>
                        }
                        emptyTitle="No Cash Advance Types"
                        emptyDescription="Add a Cash Advance Type to define its limit and liquidation rules."
                        renderRow={(row) => (
                          <CashAdvanceTypeTableRow key={row.id} row={row} onEdit={openType} onToggleStatus={setPendingStatusType} />
                        )}
                      />
                    </div>
                  </>
                )}
                {tab === "Limits" && (
                  <>
                    <div className={card}>
                      <h3 className="mb-3 flex items-center gap-2 font-semibold">
                        Cash Advance Limits
                        <ModuleInfoTooltip
                          label="How Cash Advance limits are applied"
                          title={
                            settings.limitSource
                              ? "The selected source supplies the Cash Advance limit. If it has no limit, the company default is used; the other source is not used. If neither has a limit, another request is blocked while an existing Cash Advance is open. Available capacity increases as advances are liquidated or cash is returned."
                              : "Current settings use the Cash Advance Type limit first, then the employee limit when enabled, then the company default. Select and save a limit source to use only that source, with the company default when it is blank. Available capacity increases as advances are liquidated or cash is returned."
                          }
                        />
                      </h3>
                      <FormField
                        label="Company Default Cash Advance Limit"
                        className="max-w-sm"
                        htmlFor="company-default-cash-advance-limit"
                      >
                        <MoneyNumberField
                          id="company-default-cash-advance-limit"
                          className={`${ModuleInputDefaultClassName} text-right`}
                          placeholder="No default limit"
                          value={settings.defaultLimit?.toString() ?? ""}
                          showZero={settings.defaultLimit !== null}
                          onValueChange={(value) => update("defaultLimit", value.trim() ? parseMoneyNumberInput(value) : null)}
                        />
                      </FormField>
                      <fieldset className="mt-4 space-y-2">
                        <legend className="mb-2 text-sm font-semibold">Cash Advance Limit Source</legend>
                        {CashAdvanceLimitSourceOptions.map((option) => (
                          <label key={option.value} className={ModuleSettingsChoiceLabelClassName}>
                            <input
                              type="radio"
                              name="cashAdvanceLimitSource"
                              className={ModuleSettingsChoiceInputClassName}
                              value={option.value}
                              checked={settings.limitSource === option.value}
                              onChange={() => update("limitSource", option.value)}
                            />
                            <span className="min-w-0">{option.label}</span>
                          </label>
                        ))}
                      </fieldset>
                    </div>
                    <div className={card}>
                      <h3 className="font-semibold">Employee Cash Advance Limits</h3>
                      <p className="mb-3 text-sm text-darknavy/60">
                        Manage each employee’s Cash Advance limit. Save each edited row to apply it company-wide.
                      </p>
                      <EmployeeCashAdvanceLimitsTable employees={employees} onSave={updateEmployee} />
                    </div>
                  </>
                )}
                {tab === "Controls" && (
                  <>
                    <div className={card}>
                      <h3 className="mb-3 font-semibold">General Controls</h3>
                      <Check
                        label="Auto Close Cash Advance"
                        checked={settings.autoCloseEnabled}
                        onChange={(value) => update("autoCloseEnabled", value)}
                      />
                    </div>
                    <div className={card}>
                      <h3 className="mb-3 font-semibold">New Cash Advance Request Policy</h3>
                      <div className="grid gap-2">
                        {(
                          [
                            ["BLOCK_ANY", "Block if any released Cash Advance remains unliquidated"],
                            ["BLOCK_OVERDUE", "Block only if an existing Cash Advance is overdue"],
                            ["SPECIAL_APPROVAL", "Allow subject to existing Cash Advance approval"],
                            ["WITHIN_LIMIT", "Allow multiple advances within the remaining limit"],
                          ] as const
                        ).map(([value, label]) => (
                          <label key={value} className={ModuleSettingsChoiceLabelClassName}>
                            <input
                              type="radio"
                              className={ModuleSettingsChoiceInputClassName}
                              name="requestPolicy"
                              checked={settings.requestPolicy === value}
                              onChange={() => update("requestPolicy", value)}
                            />
                            <span className="min-w-0">{label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className={card}>
                      <h3 className="mb-3 font-semibold">Voucher and date controls</h3>
                      <label className="grid max-w-sm gap-1 text-sm">
                        Journal Voucher release handling
                        <select
                          className={field}
                          value={settings.journalVoucherReleaseMode}
                          onChange={(event) =>
                            update("journalVoucherReleaseMode", event.target.value as CashAdvanceSettings["journalVoucherReleaseMode"])
                          }
                        >
                          <option value="COMBINED">Allow combined releases</option>
                          <option value="SEPARATE">Require a separate JV per release</option>
                        </select>
                      </label>
                      <div className="mt-3 grid max-w-sm grid-cols-2 gap-3">
                        <label className="grid gap-1 text-sm">
                          Date Needed offset
                          <input
                            className={field}
                            type="number"
                            inputMode="numeric"
                            step="1"
                            min="1"
                            max="8760"
                            value={settings.dueOffset}
                            onKeyDown={preventNonWholeNumberInput}
                            onPaste={preventNonWholeNumberPaste}
                            onChange={(event) => {
                              if (!event.target.value || isWholeNumberText(event.target.value))
                                update("dueOffset", Number(event.target.value));
                            }}
                          />
                        </label>
                        <label className="grid gap-1 text-sm">
                          Unit
                          <select
                            className={field}
                            value={settings.dueOffsetUnit}
                            onChange={(event) => update("dueOffsetUnit", event.target.value as CashAdvanceSettings["dueOffsetUnit"])}
                          >
                            <option value="HOURS">Hours</option>
                            <option value="DAYS">Days</option>
                          </select>
                        </label>
                      </div>
                    </div>
                  </>
                )}
                {tab === "Liquidation" && (
                  <div className={card}>
                    <h3 className="mb-3 font-semibold">Liquidation Rules</h3>
                    <label className="grid max-w-sm gap-1 text-sm">
                      Default Due Date Basis
                      <select
                        className={field}
                        value={settings.defaultDueDateBasis}
                        onChange={(event) =>
                          update("defaultDueDateBasis", event.target.value as CashAdvanceSettings["defaultDueDateBasis"])
                        }
                      >
                        <option value="CASH_RELEASE">After Cash Release</option>
                        <option value="ACTUAL_ARRIVAL">After Actual Arrival</option>
                        <option value="ACTIVITY_COMPLETION">After Activity Completion</option>
                      </select>
                    </label>
                    <label className="mt-3 grid max-w-sm gap-1 text-sm">
                      Default Liquidation Term (days)
                      <input
                        className={field}
                        type="number"
                        inputMode="numeric"
                        step="1"
                        min="0"
                        max="3650"
                        value={settings.defaultLiquidationDueDays}
                        onKeyDown={preventNonWholeNumberInput}
                        onPaste={preventNonWholeNumberPaste}
                        onChange={(event) => {
                          if (!event.target.value || isWholeNumberText(event.target.value))
                            update("defaultLiquidationDueDays", Number(event.target.value));
                        }}
                      />
                    </label>
                    <p className="mt-2 text-xs text-darknavy/60">Used when the Cash Advance Type has no term.</p>
                    <div className="mt-4 space-y-2">
                      <Check
                        label="Allow overriding the Cash Advance Type liquidation term"
                        checked={settings.allowLiquidationTermOverride}
                        onChange={(value) => update("allowLiquidationTermOverride", value)}
                      />
                      <Check
                        label="Use business hours in computing due dates"
                        checked={settings.useBusinessHours}
                        onChange={(value) => update("useBusinessHours", value)}
                      />
                    </div>
                    <p className="mt-2 text-xs text-darknavy/60">
                      Business-hours calculation is a saved setting; it does not change due dates yet.
                    </p>
                  </div>
                )}
                {tab === "Settlement" && (
                  <>
                    <div className={card}>
                      <h3 className="mb-3 font-semibold">Settlement Options</h3>
                      <div className="space-y-2">
                        <Check
                          label="Allow partial cash returns"
                          checked={settings.allowPartialReturns}
                          onChange={(value) => update("allowPartialReturns", value)}
                        />
                        <Check
                          label="Allow excess expense reimbursement"
                          checked={settings.allowExcessReimbursement}
                          onChange={(value) => update("allowExcessReimbursement", value)}
                        />
                        <Check
                          label="Allow multiple liquidation Journal Vouchers per Cash Advance"
                          checked={settings.allowMultipleLiquidationJvs}
                          onChange={(value) => update("allowMultipleLiquidationJvs", value)}
                        />
                        <Check
                          label="Allow partial returns across receipt modules"
                          checked={settings.allowMultipleRefundDestinations}
                          onChange={(value) => update("allowMultipleRefundDestinations", value)}
                        />
                      </div>
                      <fieldset className="mt-4 space-y-2">
                        <legend className="font-medium">Allowed Receipt Modules for Cash Return</legend>
                        {CashAdvanceRefundDocumentOptions.map((option) => (
                          <Check
                            key={option.value}
                            label={option.label}
                            checked={settings.allowedRefundDocumentTypes.includes(option.value)}
                            onChange={(checked) =>
                              update(
                                "allowedRefundDocumentTypes",
                                checked
                                  ? [...settings.allowedRefundDocumentTypes, option.value]
                                  : settings.allowedRefundDocumentTypes.filter((item) => item !== option.value),
                              )
                            }
                          />
                        ))}
                      </fieldset>
                    </div>
                    <div className={card}>
                      <Check
                        label="Automatically deduct unsettled advances from salary"
                        checked={settings.autoSalaryDeduction}
                        onChange={(value) => update("autoSalaryDeduction", value)}
                      />
                      <p className="mt-2 text-xs text-darknavy/60">
                        Saved for future payroll integration; no salary is deducted by this setting yet.
                      </p>
                    </div>
                  </>
                )}
                {tab === "Approval & Notifications" && (
                  <>
                    <div className={card}>
                      <h3 className="mb-3 font-semibold">Approval</h3>
                      <Check
                        label="Require Cash Advance Amount Approval"
                        checked={settings.approvalAmountEnabled}
                        onChange={(value) => update("approvalAmountEnabled", value)}
                      />
                      <p className="mt-2 text-sm">
                        Cash Advance approval limits are configured in{" "}
                        <Link className="underline" href="/books/system-administration/approval-management">
                          Approval Management
                        </Link>
                        .
                      </p>
                    </div>
                    <div className={card}>
                      <h3 className="mb-3 font-semibold">Notifications</h3>
                      <Check
                        label="Send reminder before liquidation deadline"
                        checked={settings.reminderEnabled}
                        onChange={(value) => update("reminderEnabled", value)}
                      />
                      <label className="mt-3 grid max-w-xs gap-1 text-sm">
                        Days before due date
                        <input
                          className={field}
                          type="number"
                          inputMode="numeric"
                          step="1"
                          min="1"
                          max="365"
                          value={settings.reminderDaysBefore}
                          onKeyDown={preventNonWholeNumberInput}
                          onPaste={preventNonWholeNumberPaste}
                          onChange={(event) => {
                            if (!event.target.value || isWholeNumberText(event.target.value))
                              update("reminderDaysBefore", Number(event.target.value));
                          }}
                        />
                      </label>
                      <div className="mt-3">
                        <Check
                          label="Notify approvers for overdue Cash Advances"
                          checked={settings.overdueAlertsEnabled}
                          onChange={(value) => update("overdueAlertsEnabled", value)}
                        />
                      </div>
                      <p className="mt-2 text-xs text-darknavy/60">
                        Email and app delivery are future behavior. These settings do not send notifications yet.
                      </p>
                    </div>
                  </>
                )}
              </div>
              {tab !== "Cash Advance Types" && (
                <div className={`${card} flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between`}>
                  <p className="min-w-0 flex-1 text-xs text-darknavy/60">
                    Saved policy changes apply to new Cash Advances. Existing posted transactions keep their recorded terms.
                  </p>
                  <div className="grid w-full gap-2 sm:flex sm:w-auto sm:flex-wrap">
                    <button
                      type="button"
                      className="rounded-md border border-darknavy/25 px-4 py-2 text-sm"
                      onClick={() => setSettings({ ...settings, ...defaults })}
                    >
                      Reset to Defaults
                    </button>
                    <button
                      type="button"
                      disabled={!dirty || saving}
                      onClick={() => void save()}
                      className="rounded-md bg-darknavy px-4 py-2 text-sm text-white disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
      {draftType && (
        <ModuleDrawer
          className="books-compact-drawer"
          description="Define company-wide Cash Advance rules."
          eyebrow="Cash Advance Types"
          isOpen
          isSaving={saving}
          maxWidthClassName="max-w-3xl"
          onClose={() => setDraftType(null)}
          title={`${draftType.id ? "Edit" : "Add"} Cash Advance Type`}
          footer={
            <div className="grid w-full gap-2 sm:flex sm:justify-end">
              <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => setDraftType(null)}>
                Cancel
              </button>
              <button type="button" disabled={saving} onClick={() => void saveType()} className={moduleHeaderActionClassNames.primary}>
                {saving ? "Saving..." : "Save Cash Advance Type"}
              </button>
            </div>
          }
        >
          <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
            <FormField label="Cash Advance Type Name" className="sm:col-span-2" required>
              <input value={draftType.name} onChange={(event) => setDraftType({ ...draftType, name: event.target.value })} />
            </FormField>
            <FormField label="Liquidation Term">
              <AppAdvancedDropdown
                className="w-full min-w-0"
                addAction={
                  termDropdown.permissions.canCreate ? { label: "Add Terms", onClick: () => setIsTermDialogOpen(true) } : undefined
                }
                options={
                  draftType.liquidationTermId && !termDropdown.options.some((option) => option.value === draftType.liquidationTermId)
                    ? [
                        { value: draftType.liquidationTermId, name: draftType.liquidationTermName ?? "Selected term" },
                        ...termDropdown.options,
                      ]
                    : termDropdown.options
                }
                placeholder="Select Liquidation Term"
                searchPlaceholder="Search Liquidation Term"
                value={draftType.liquidationTermId ?? ""}
                onChange={(value) => {
                  const id = String(value ?? "");
                  const term = termDropdown.terms.find((item) => item.id === id);
                  setDraftType({ ...draftType, liquidationTermId: id || null, liquidationTermName: term?.name ?? null });
                }}
              />
            </FormField>
            <FormField label="Cash Advance Limit">
              <input
                inputMode="decimal"
                value={limitText}
                onBlur={() => setLimitText(formatMoneyNumberDisplayValue(limitText))}
                onChange={(event) => {
                  const value = formatMoneyNumberInput(event.target.value);
                  setLimitText(value);
                  setDraftType({ ...draftType, limit: value ? parseMoneyNumberInput(value) : null });
                }}
              />
            </FormField>
            <FormField label="Description" className="sm:col-span-2">
              <AppLimitedTextarea
                value={draftType.description ?? ""}
                onChange={(event) => setDraftType({ ...draftType, description: event.target.value })}
              />
            </FormField>
            <FormField label="Status" required>
              <AppSwitch
                value={draftType.status}
                trueOption={{ label: "Active", value: "ACTIVE" }}
                falseOption={{ label: "Inactive", value: "INACTIVE" }}
                onChange={(status) => setDraftType({ ...draftType, status })}
              />
            </FormField>
          </div>
        </ModuleDrawer>
      )}
      {isTermDialogOpen && termDropdown.permissions.canCreate && (
        <TermsMaintenanceQuickAddDialog
          isOpen
          onClose={() => setIsTermDialogOpen(false)}
          onSaved={(term) => {
            setDraftType((current) => (current ? { ...current, liquidationTermId: term.id, liquidationTermName: term.name } : current));
            void termDropdown.refetch();
            setIsTermDialogOpen(false);
          }}
        />
      )}
      <AppDialog
        isOpen={Boolean(pendingStatusType)}
        title={pendingStatusType?.status === "ACTIVE" ? "Deactivate Cash Advance Type?" : "Activate Cash Advance Type?"}
        description={
          pendingStatusType?.status === "ACTIVE"
            ? `${pendingStatusType.name} will remain in history but will no longer be available for new Cash Advances.`
            : `${pendingStatusType?.name ?? "This Cash Advance Type"} will be available for selection again.`
        }
        confirmLabel={pendingStatusType?.status === "ACTIVE" ? "Deactivate" : "Activate"}
        tone={pendingStatusType?.status === "ACTIVE" ? "deactivate" : "activate"}
        onCancel={() => setPendingStatusType(null)}
        onConfirm={() => (pendingStatusType ? toggleType(pendingStatusType) : Promise.resolve())}
      />
    </section>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className={ModuleSettingsChoiceLabelClassName}>
      <input
        type="checkbox"
        className={ModuleSettingsChoiceInputClassName}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="min-w-0">{label}</span>
    </label>
  );
}
