"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Briefcase, Layers, ListTree, Save, Users } from "lucide-react";
import { type MasterModuleSystem } from "@gr8books/frontend/platform/services/master/module-systems/MasterModuleSystemApi";
import {
  MasterModuleSystemsHref,
  getMasterModuleSystemSidebarHref,
} from "@gr8books/frontend/platform/constants/master/module-systems/MasterModuleSystemConstants";
import {
  MasterModuleSystemStatuses,
  useMasterModuleSystemFormPage,
  type MasterModuleSystemDraft,
} from "@gr8books/frontend/platform/hooks/master/module-systems/useMasterModuleSystemFormPage";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { AppSkeleton } from "@gr8books/frontend/shared/ui/feedback/AppSkeleton";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { ModuleSystemPageSkeleton } from "@gr8books/frontend/platform/ui/master/module-systems/ModuleSystemPageSkeleton";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";
import type { MasterModuleSystemFormPageProps } from "@gr8books/frontend/platform/types/master/module-systems/MasterModuleSystemTypes";

const ControlClassName =
  "h-10 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-semibold text-darknavy shadow-sm transition placeholder:text-darknavy/35 focus:border-skyblue focus:outline-none focus:ring-4 focus:ring-skyblue/15";

export function MasterModuleSystemFormPage({ mode, recordId }: MasterModuleSystemFormPageProps) {
  const {
    effectiveMetadataDraft,
    effectiveModuleDraft,
    isRecordLoading,
    modules,
    modulesQuery,
    record,
    saveMutation,
    toggleModule,
    toggleModules,
    updateMetadataDraft,
  } = useMasterModuleSystemFormPage({ mode, recordId });

  if (isRecordLoading) {
    return <ModuleSystemPageSkeleton />;
  }

  if (mode === "edit" && !record) {
    return (
      <ModuleNotFound
        title="System not found"
        description="The selected module system is not available in the master system list."
        actionHref={MasterModuleSystemsHref}
        actionLabel="Back to systems"
      />
    );
  }

  return (
    <section className="grid gap-5">
      <ModuleHeader
        variant="card"
        titleAs="h1"
        eyebrow="Master"
        title={mode === "add" ? "Add System" : `Edit ${record?.name ?? "System"}`}
        description="Maintain the system identity and module assignments used by plans and sidebar templates."
        actions={
          <>
            <Link href={MasterModuleSystemsHref} className={moduleHeaderActionClassNames.secondary}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
            {record ? (
              <Link href={getMasterModuleSystemSidebarHref(record.id)} className={moduleHeaderActionClassNames.secondary}>
                <ListTree className="h-4 w-4" aria-hidden="true" />
                Configure Sidebar
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending}
              className={moduleHeaderActionClassNames.primary}
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {saveMutation.isPending ? "Saving..." : "Save"}
            </button>
          </>
        }
      />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <SystemDetailsPanel draft={effectiveMetadataDraft} onUpdate={updateMetadataDraft} />
        <AssignedModulesPanel
          isLoading={modulesQuery.isLoading}
          moduleDraft={effectiveModuleDraft}
          modules={modules}
          onToggle={toggleModule}
          onToggleMany={toggleModules}
        />
      </div>
    </section>
  );
}

function SystemDetailsPanel({ draft, onUpdate }: { draft: MasterModuleSystemDraft; onUpdate: (draft: MasterModuleSystemDraft) => void }) {
  return (
    <section className="grid content-start gap-4 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm">
      <div>
        <h2 className="text-base font-semibold text-darknavy">System Details</h2>
        <p className="mt-1 text-sm text-darknavy/52">Set the master-maintained identity for this module system.</p>
      </div>
      <div>
        <TextField isRequired label="Name" value={draft.name} onChange={(name) => onUpdate({ ...draft, name })} />
      </div>
      <label className="grid gap-1.5 text-sm font-semibold text-darknavy/58">
        Description
        <textarea
          value={draft.description}
          onChange={(event) => onUpdate({ ...draft, description: event.target.value })}
          rows={6}
          className={joinClasses(ControlClassName, "h-auto py-3")}
        />
      </label>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold text-darknavy/58">
          Order
          <input
            type="number"
            min={0}
            value={draft.sortOrder}
            onChange={(event) =>
              onUpdate({
                ...draft,
                sortOrder: Math.max(0, Number(event.target.value) || 0),
              })
            }
            className={ControlClassName}
          />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold text-darknavy/58">
          Status
          <select
            value={draft.status}
            onChange={(event) =>
              onUpdate({
                ...draft,
                status: event.target.value as MasterModuleSystemDraft["status"],
              })
            }
            className={ControlClassName}
          >
            <option value={MasterModuleSystemStatuses.active}>{MasterModuleSystemStatuses.active}</option>
            <option value={MasterModuleSystemStatuses.inactive}>{MasterModuleSystemStatuses.inactive}</option>
            <option value={MasterModuleSystemStatuses.draft}>{MasterModuleSystemStatuses.draft}</option>
          </select>
        </label>
      </div>
    </section>
  );
}

const SystemConfig: Record<string, { label: string; badgeClass: string; activeTabClass: string; icon: typeof BookOpen }> = {
  BOOKS: {
    label: "Books",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    activeTabClass: "border-emerald-600 bg-emerald-50/70 text-emerald-800",
    icon: BookOpen,
  },
  PAYROLL: {
    label: "Payroll",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200/80",
    activeTabClass: "border-purple-600 bg-purple-50/70 text-purple-800",
    icon: Users,
  },
  CRM: {
    label: "CRM",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80",
    activeTabClass: "border-amber-600 bg-amber-50/70 text-amber-800",
    icon: Briefcase,
  },
};

const SystemTabAll = "ALL" as const;
const SystemTabBooks = "BOOKS" as const;
const SystemTabPayroll = "PAYROLL" as const;
const SystemTabCrm = "CRM" as const;

const SystemTabKeys = [SystemTabAll, SystemTabBooks, SystemTabPayroll, SystemTabCrm] as const;
type SystemTabKey = (typeof SystemTabKeys)[number];

function AssignedModulesPanel({
  isLoading,
  moduleDraft,
  modules,
  onToggle,
  onToggleMany,
}: {
  isLoading: boolean;
  moduleDraft: Set<string>;
  modules: MasterModuleSystem["modules"];
  onToggle: (moduleCode: string) => void;
  onToggleMany: (moduleCodes: string[], shouldSelect: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState<SystemTabKey>(SystemTabAll);

  const normalizedModules = useMemo(
    () =>
      modules.map((m) => ({
        ...m,
        system: m.system?.toUpperCase() || SystemTabBooks,
      })),
    [modules],
  );

  const countsBySystem = useMemo(() => {
    const counts: Record<string, { total: number; selected: number }> = {
      [SystemTabAll]: { total: normalizedModules.length, selected: moduleDraft.size },
      [SystemTabBooks]: { total: 0, selected: 0 },
      [SystemTabPayroll]: { total: 0, selected: 0 },
      [SystemTabCrm]: { total: 0, selected: 0 },
    };
    for (const mod of normalizedModules) {
      const sys = mod.system in counts ? mod.system : SystemTabBooks;
      counts[sys].total += 1;
      if (moduleDraft.has(mod.code)) {
        counts[sys].selected += 1;
      }
    }
    return counts;
  }, [normalizedModules, moduleDraft]);

  const filteredModules = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return normalizedModules.filter((module) => {
      if (selectedTab !== SystemTabAll && module.system !== selectedTab) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = [module.name, module.code, module.description, module.system].join(" ").toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedModules, query, selectedTab]);

  const groupedModules = useMemo(() => {
    const order = selectedTab === SystemTabAll ? [SystemTabBooks, SystemTabPayroll, SystemTabCrm] : [selectedTab];
    return order
      .map((key) => {
        const systemModules = filteredModules.filter((m) => m.system === key);
        return {
          systemKey: key,
          label: SystemConfig[key]?.label ?? key,
          config: SystemConfig[key] ?? SystemConfig[SystemTabBooks],
          modules: systemModules,
        };
      })
      .filter((group) => group.modules.length > 0);
  }, [filteredModules, selectedTab]);

  const filteredModuleCodes = useMemo(() => filteredModules.map((m) => m.code), [filteredModules]);
  const selectedFilteredCount = useMemo(
    () => filteredModuleCodes.filter((code) => moduleDraft.has(code)).length,
    [filteredModuleCodes, moduleDraft],
  );
  const hasFilteredModules = filteredModuleCodes.length > 0;
  const isFilteredSelectionComplete = hasFilteredModules && selectedFilteredCount === filteredModuleCodes.length;

  return (
    <section className="grid content-start gap-4 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-darknavy">Assigned Modules</h2>
          <p className="mt-0.5 text-sm text-darknavy/52">
            {moduleDraft.size} of {modules.length} total modules selected for this system.
          </p>
        </div>
      </div>

      {/* System Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-darknavy/8 pb-2">
        <button
          type="button"
          onClick={() => setSelectedTab("ALL")}
          className={joinClasses(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition border",
            selectedTab === "ALL"
              ? "border-skyblue bg-skyblue/10 text-darknavy"
              : "border-transparent bg-offwhite/70 text-darknavy/65 hover:bg-darknavy/5 hover:text-darknavy",
          )}
        >
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>All Systems</span>
          <span className="ml-1 rounded-full bg-darknavy/10 px-1.5 py-0.2 text-[10px] font-bold text-darknavy">
            {countsBySystem.ALL.selected}/{countsBySystem.ALL.total}
          </span>
        </button>

        {(["BOOKS", "PAYROLL", "CRM"] as const).map((key) => {
          const cfg = SystemConfig[key];
          const Icon = cfg.icon;
          const isSelected = selectedTab === key;
          const stat = countsBySystem[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedTab(key)}
              className={joinClasses(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition border",
                isSelected
                  ? cfg.activeTabClass
                  : "border-transparent bg-offwhite/70 text-darknavy/65 hover:bg-darknavy/5 hover:text-darknavy",
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{cfg.label}</span>
              <span className="ml-1 rounded-full bg-darknavy/10 px-1.5 py-0.2 text-[10px] font-bold text-darknavy">
                {stat.selected}/{stat.total}
              </span>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <AppSkeleton className="h-10 w-full rounded-lg" />
      ) : (
        <label className="relative block min-w-0">
          <span className="sr-only">Search modules</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${selectedTab === "ALL" ? "all" : (SystemConfig[selectedTab]?.label ?? "")} modules by name, code, or description...`}
            className={ControlClassName}
          />
        </label>
      )}

      <div className="min-h-[18rem] max-h-[34rem] overflow-y-auto rounded-lg border border-darknavy/10">
        {isLoading ? (
          <AssignedModulesSkeleton />
        ) : hasFilteredModules ? (
          <label className="grid cursor-pointer grid-cols-[1.25rem_minmax(0,1fr)_auto] gap-3 border-b border-darknavy/8 bg-offwhite/80 px-4 py-3 hover:bg-skyblue/8">
            <input
              type="checkbox"
              checked={isFilteredSelectionComplete}
              onChange={(event) => onToggleMany(filteredModuleCodes, event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/20"
            />
            <span className="text-sm font-semibold text-darknavy">
              {query.trim()
                ? "Select all matching modules"
                : `Select all in ${selectedTab === "ALL" ? "current view" : SystemConfig[selectedTab]?.label}`}
            </span>
            <span className="text-xs font-bold text-darknavy/45">
              {selectedFilteredCount}/{filteredModuleCodes.length} selected
            </span>
          </label>
        ) : null}

        {groupedModules.map((group) => {
          const groupCodes = group.modules.map((m) => m.code);
          const groupSelectedCount = groupCodes.filter((code) => moduleDraft.has(code)).length;
          const isGroupAllSelected = groupCodes.length > 0 && groupSelectedCount === groupCodes.length;
          const GroupIcon = group.config.icon;

          return (
            <div key={group.systemKey} className="border-b border-darknavy/10 last:border-b-0">
              {/* Group Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-offwhite/50 px-4 py-2 border-y border-darknavy/6 first:border-t-0">
                <div className="flex items-center gap-2">
                  <GroupIcon className="h-4 w-4 text-darknavy/60" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wider text-darknavy/75">{group.label} Modules</span>
                  <span className={joinClasses("rounded border px-1.5 py-0.2 text-[10px] font-semibold", group.config.badgeClass)}>
                    {groupSelectedCount}/{group.modules.length} selected
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleMany(groupCodes, !isGroupAllSelected)}
                  className="text-xs font-semibold text-skyblue hover:underline"
                >
                  {isGroupAllSelected ? `Deselect all ${group.label}` : `Select all ${group.label}`}
                </button>
              </div>

              {/* Group Modules */}
              {group.modules.map((module) => {
                const isChecked = moduleDraft.has(module.code);
                const modCfg = SystemConfig[module.system] ?? SystemConfig.BOOKS;
                return (
                  <label
                    key={module.code}
                    className="grid cursor-pointer grid-cols-[1.25rem_minmax(0,1fr)_auto] gap-3 border-b border-darknavy/6 px-4 py-2.5 last:border-b-0 hover:bg-skyblue/8 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggle(module.code)}
                      className="mt-0.5 h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/20"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-darknavy">{module.name}</span>
                      <span className="mt-0.5 block text-xs font-medium text-darknavy/48">{module.description || module.code}</span>
                    </span>
                    <div className="flex items-center">
                      <span
                        className={joinClasses(
                          "rounded border px-1.5 py-0.5 text-[10px] font-bold tracking-wide uppercase",
                          modCfg.badgeClass,
                        )}
                      >
                        {modCfg.label}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          );
        })}

        {!isLoading && filteredModules.length === 0 ? (
          <div className="grid min-h-[18rem] place-items-center px-4 py-6 text-center">
            <p className="text-sm font-semibold text-darknavy/52">
              {query ? "No modules matching your search" : "No modules available in this system"}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function AssignedModulesSkeleton() {
  return (
    <div className="grid gap-0">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="grid grid-cols-[1.25rem_minmax(0,1fr)_4rem] gap-3 border-b border-darknavy/6 px-4 py-3 last:border-b-0">
          <AppSkeleton className="mt-0.5 h-4 w-4 rounded" />
          <div className="grid gap-2">
            <AppSkeleton className="h-4 w-2/3 rounded" />
            <AppSkeleton className="h-3 w-full max-w-sm rounded" />
          </div>
          <AppSkeleton className="h-3 w-14 rounded" />
        </div>
      ))}
    </div>
  );
}

function TextField({
  isRequired = false,
  label,
  value,
  onChange,
}: {
  isRequired?: boolean;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold text-darknavy/58">
      <span>
        {label}
        <ModuleFieldRequiredMark className="text-coralpink" fallbackRequired={isRequired} label={label} leadingSpace />
      </span>
      <input value={value} onChange={(event) => onChange(event.target.value)} className={ControlClassName} />
    </label>
  );
}
