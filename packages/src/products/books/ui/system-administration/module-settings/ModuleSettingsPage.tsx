"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { type ColumnDef, getCoreRowModel, getPaginationRowModel, useReactTable } from "@tanstack/react-table";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import {
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { formatMoneyNumberDisplayValue, formatMoneyNumberInput, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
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
type TypeDraft = Pick<CashAdvanceType, "name" | "description" | "liquidationTermId" | "liquidationTermName" | "limit" | "status"> & { id?: string };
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
  "w-full rounded-md border border-darknavy/25 bg-white px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none";
const card = "rounded-lg border border-darknavy/15 bg-white p-5";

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
  const [refreshingTypes, setRefreshingTypes] = useState(false);
  const [limitText, setLimitText] = useState("");
  const [tab, setTab] = useState<Tab>("Cash Advance Types");
  const [branchId, setBranchId] = useState<number | null>(null);
  const [draftType, setDraftType] = useState<TypeDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const termDropdown = useTermDropdownOptions();
  const filteredTypes = useMemo(
    () =>
      types.filter((row) => row.name.toLowerCase().includes(typeSearch.trim().toLowerCase()) && (!typeStatus || row.status === typeStatus)),
    [types, typeSearch, typeStatus],
  );
  const typeColumns = useMemo<ColumnDef<CashAdvanceType>[]>(
    () => [
      { accessorKey: "name", header: "Cash Advance Type" },
      { accessorKey: "liquidationTermName", header: "Liquidation Term" },
      { accessorKey: "limit", header: "Limit" },
      { accessorKey: "status", header: "Status" },
      { id: "actions", header: "Actions", enableSorting: false },
    ],
    [],
  );
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const typeTable = useReactTable({
    data: filteredTypes,
    columns: typeColumns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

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
    if (!Number.isInteger(settings.dueOffset) || settings.dueOffset < 1 || settings.dueOffset > 8760)
      return toast.error("Enter a Date Needed offset from 1 to 8760.");
    if (
      !Number.isInteger(settings.defaultLiquidationDueDays) ||
      settings.defaultLiquidationDueDays < 0 ||
      settings.defaultLiquidationDueDays > 3650
    )
      return toast.error("Enter a liquidation term from 0 to 3650 days.");
    if (settings.defaultLimit !== null && (!Number.isFinite(settings.defaultLimit) || settings.defaultLimit < 0))
      return toast.error("Enter a valid default limit.");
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
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not update status.");
    }
  }

  async function updateEmployee(row: EmployeeCashAdvanceLimit, limit: number | null) {
    try {
      const saved = await saveEmployeeCashAdvanceLimit(row.id, limit);
      setEmployees((current) => current.map((item) => (item.id === saved.id ? saved : item)));
      toast.success(`${row.name}'s Cash Advance limit saved.`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save employee limit.");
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
    <section className="grid h-[calc(100vh-4rem)] min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-4 overflow-hidden text-darknavy">
      <ModuleHeader variant="panel" title="Module Settings" titleAs="h1" description="Configure rules for each module." />
      <div className="grid min-h-0 grid-cols-1 gap-4 overflow-hidden lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-darknavy/10 bg-white" aria-label="Available modules">
          <div className="shrink-0 border-b border-darknavy/10 p-3">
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
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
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
        <main className="min-w-0 space-y-3 overflow-y-auto rounded-lg border border-darknavy/10 bg-white p-4">
          {selectedCode !== "CA" ? (
            <div className={card}>
              <h2 className="text-lg font-semibold">{selected?.name}</h2>
              <p className="text-sm text-darknavy/60">No settings are available for this module yet.</p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">Cash Advance Settings</h2>
                  <p className="text-sm text-darknavy/60">Configure types, limits, controls, and settlement policies.</p>
                </div>
                <label className="flex items-center gap-3 text-sm font-medium">
                  <span className="whitespace-nowrap">Branch Scope:</span>
                  <select
                    className={`${field} min-w-48`}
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
                    className={`rounded-md border px-4 py-2 text-sm ${tab === item ? "border-darknavy bg-darknavy text-white" : "border-darknavy/20 bg-white hover:bg-darknavy/5"}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div role="tabpanel" className="grid min-w-0 gap-3">
                {tab === "Cash Advance Types" && (
                  <>
                    <div className={card}>
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">Cash Advance Type Maintenance</h3>
                          <p className="text-sm text-darknavy/60">Company-wide types and liquidation rules.</p>
                        </div>
                        <button type="button" className={moduleHeaderActionClassNames.primary} onClick={() => openType()}>
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          Add Cash Advance Type
                        </button>
                      </div>
                      <ModuleTable
                        table={typeTable}
                        density="compact"
                        variant="embedded"
                        minWidthClassName="min-w-[40rem]"
                        maxHeightClassName="max-h-80"
                        paginationStorageKey="cash-advance-types"
                        tableTitle="Cash Advance Types"
                        toolbar={
                          <ModuleTableToolbar className="sm:p-3 lg:grid-cols-[minmax(12rem,2fr)_minmax(10rem,1fr)_auto]">
                            <ModuleTableSearch
                              label="Search Cash Advance Types"
                              placeholder="Search name"
                              value={typeSearch}
                              onChange={setTypeSearch}
                            />
                            <ModuleTableFilterSelect
                              label="Status"
                              value={typeStatus}
                              onChange={setTypeStatus}
                              options={[
                                { label: "All statuses", value: "" },
                                { label: "Active", value: "ACTIVE" },
                                { label: "Inactive", value: "INACTIVE" },
                              ]}
                            />
                            <ModuleTableResetButton isRefreshing={refreshingTypes} onClick={() => void refreshTypes()} />
                          </ModuleTableToolbar>
                        }
                        emptyTitle="No Cash Advance Types"
                        emptyDescription="Add a Cash Advance Type to define its limit and liquidation rules."
                        renderRow={(tableRow) => {
                          const row = tableRow.original;
                          return (
                            <tr key={row.id} className="module-table-row">
                              <td className="px-4 py-3 font-medium">{row.name}</td>
                              <td className="px-4 py-3">
                                {row.liquidationTermName ?? (row.term === null ? "Default" : `${row.term} ${row.termUnit?.toLowerCase()}`)}
                              </td>
                              <td className="px-4 py-3">{row.limit === null ? "Fallback" : row.limit.toLocaleString()}</td>
                              <td className="px-4 py-3">{row.status}</td>
                              <td className="px-4 py-3">
                                <ModuleTableActions>
                                  <ModuleTableActionButton variant="edit" label={`Edit ${row.name}`} onClick={() => openType(row)} />
                                  <ModuleTableActionButton
                                    variant={row.status === "ACTIVE" ? "inactive" : "active"}
                                    label={`${row.status === "ACTIVE" ? "Deactivate" : "Activate"} ${row.name}`}
                                    onClick={() => void toggleType(row)}
                                  />
                                </ModuleTableActions>
                              </td>
                            </tr>
                          );
                        }}
                      />
                    </div>
                  </>
                )}
                {tab === "Limits" && (
                  <>
                    <div className={card}>
                      <h3 className="mb-3 font-semibold">CA Limits</h3>
                      <label className="grid max-w-sm gap-1 text-sm">
                        Company Default CA Limit
                        <input
                          className={field}
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="No default limit"
                          value={settings.defaultLimit ?? ""}
                          onChange={(event) => update("defaultLimit", event.target.value === "" ? null : Number(event.target.value))}
                        />
                      </label>
                      <p className="mt-2 text-xs text-darknavy/60">
                        Priority: CA Type → employee Party → company default. Capacity returns as advances are settled.
                      </p>
                      <div className="mt-3">
                        <Check
                          label="Use a Party’s CA Limit when the type has no limit"
                          checked={settings.allowPartyLimitOverride}
                          onChange={(value) => update("allowPartyLimitOverride", value)}
                        />
                      </div>
                    </div>
                    <div className={card}>
                      <h3 className="mb-3 font-semibold">Employee-Specific Limits</h3>
                      <div className="max-h-72 overflow-y-auto">
                        {employees.map((row) => (
                          <EmployeeLimitRow key={row.id} row={row} onSave={updateEmployee} />
                        ))}
                      </div>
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
                      <h3 className="mb-3 font-semibold">New CA Request Policy</h3>
                      <div className="grid gap-2">
                        {(
                          [
                            ["BLOCK_ANY", "Block if any released CA remains unliquidated"],
                            ["BLOCK_OVERDUE", "Block only if an existing CA is overdue"],
                            ["SPECIAL_APPROVAL", "Allow subject to existing CA approval"],
                            ["WITHIN_LIMIT", "Allow multiple advances within the remaining limit"],
                          ] as const
                        ).map(([value, label]) => (
                          <label key={value} className="flex gap-2 text-sm">
                            <input
                              type="radio"
                              name="requestPolicy"
                              checked={settings.requestPolicy === value}
                              onChange={() => update("requestPolicy", value)}
                            />
                            {label}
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
                            min="1"
                            max="8760"
                            value={settings.dueOffset}
                            onChange={(event) => update("dueOffset", Number(event.target.value))}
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
                        min="0"
                        max="3650"
                        value={settings.defaultLiquidationDueDays}
                        onChange={(event) => update("defaultLiquidationDueDays", Number(event.target.value))}
                      />
                    </label>
                    <p className="mt-2 text-xs text-darknavy/60">Used when the CA Type has no term.</p>
                    <div className="mt-4 space-y-2">
                      <Check
                        label="Allow overriding the CA Type liquidation term"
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
                          label="Allow multiple liquidation JVs per CA"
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
                        label="Require CA Amount Approval"
                        checked={settings.approvalAmountEnabled}
                        onChange={(value) => update("approvalAmountEnabled", value)}
                      />
                      <p className="mt-2 text-sm">
                        Approval limits are configured in{" "}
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
                          min="1"
                          max="365"
                          value={settings.reminderDaysBefore}
                          onChange={(event) => update("reminderDaysBefore", Number(event.target.value))}
                        />
                      </label>
                      <div className="mt-3">
                        <Check
                          label="Notify approvers for overdue CAs"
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
              <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>
                <p className="text-xs text-darknavy/60">
                  Saved policy changes apply to new Cash Advances. Existing posted transactions keep their recorded terms.
                </p>
                <div className="flex gap-2">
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
            <div className="flex justify-end gap-2">
              <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => setDraftType(null)}>
                Cancel
              </button>
              <button type="button" disabled={saving} onClick={() => void saveType()} className={moduleHeaderActionClassNames.primary}>
                {saving ? "Saving..." : "Save Cash Advance Type"}
              </button>
            </div>
          }
        >
          <div className="grid gap-5 px-6 py-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Cash Advance Type Name" required>
                <input value={draftType.name} onChange={(event) => setDraftType({ ...draftType, name: event.target.value })} />
              </FormField>
              <FormField label="Liquidation Term">
                <AppAdvancedDropdown
                  className="w-full min-w-0"
                  options={
                    draftType.liquidationTermId && !termDropdown.options.some((option) => option.value === draftType.liquidationTermId)
                      ? [
                          { value: draftType.liquidationTermId, name: draftType.liquidationTermName ?? "Selected term" },
                          ...termDropdown.options,
                        ]
                      : termDropdown.options
                  }
                  placeholder="Use default liquidation term"
                  searchPlaceholder="Search Liquidation Term"
                  value={draftType.liquidationTermId ?? ""}
                  onChange={(value) => {
                    const id = String(value ?? "");
                    const term = termDropdown.terms.find((item) => item.id === id);
                    setDraftType({ ...draftType, liquidationTermId: id || null, liquidationTermName: term?.name ?? null });
                  }}
                />
              </FormField>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Cash Advance Limit">
                <input
                  inputMode="decimal"
                  placeholder="Use employee or company limit"
                  value={limitText}
                  onChange={(event) => {
                    const value = formatMoneyNumberInput(event.target.value);
                    setLimitText(value);
                    setDraftType({ ...draftType, limit: value ? parseMoneyNumberInput(value) : null });
                  }}
                />
              </FormField>
            </div>
            <FormField label="Description">
              <textarea
                value={draftType.description ?? ""}
                onChange={(event) => setDraftType({ ...draftType, description: event.target.value })}
              />
            </FormField>
            <div className="max-w-sm">
              <FormField label="Status" required>
                <AppSwitch
                  value={draftType.status}
                  trueOption={{ label: "Active", value: "ACTIVE" }}
                  falseOption={{ label: "Inactive", value: "INACTIVE" }}
                  onChange={(status) => setDraftType({ ...draftType, status })}
                />
              </FormField>
            </div>
          </div>
        </ModuleDrawer>
      )}
    </section>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" className="accent-darknavy" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}

function EmployeeLimitRow({
  row,
  onSave,
}: {
  row: EmployeeCashAdvanceLimit;
  onSave: (row: EmployeeCashAdvanceLimit, limit: number | null) => void;
}) {
  const [value, setValue] = useState(row.limit?.toString() ?? "");
  useEffect(() => setValue(row.limit?.toString() ?? ""), [row.limit]);
  return (
    <div className="flex items-center gap-3 border-b py-2 text-sm">
      <span className="min-w-0 flex-1 truncate">{row.name}</span>
      <input
        aria-label={`${row.name} CA limit`}
        className={`${field} max-w-36`}
        type="number"
        min="0"
        step="0.01"
        placeholder="No limit"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <button
        type="button"
        className="underline disabled:opacity-50"
        disabled={value === (row.limit?.toString() ?? "")}
        onClick={() => onSave(row, value === "" ? null : Number(value))}
      >
        Save
      </button>
    </div>
  );
}
