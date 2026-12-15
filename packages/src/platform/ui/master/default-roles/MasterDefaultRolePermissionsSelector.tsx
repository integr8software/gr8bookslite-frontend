"use client";

import { Fragment, useMemo, useState } from "react";
import { Check, ChevronDown, ChevronRight, ShieldCheck, Layers3 } from "lucide-react";
import { MasterDefaultRolePermissionActions } from "@gr8books/frontend/platform/constants/master/default-roles/MasterDefaultRoleConstants";
import type {
  MasterDefaultRoleModulePermission,
  MasterDefaultRolePermissionAction,
  MasterSystemModuleOption,
  MasterSystemOption,
} from "@gr8books/frontend/platform/types/master/default-roles/MasterDefaultRoleTypes";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

type MasterDefaultRolePermissionsSelectorProps = {
  disabled?: boolean;
  error?: string;
  modules: MasterDefaultRoleModulePermission[];
  onChange: (modules: MasterDefaultRoleModulePermission[]) => void;
  selectedSystems: readonly MasterSystemOption[];
};

const ALL_SYSTEMS_TAB = "ALL" as const;
const ACTIVE_CONTROL_CLASS = "active-neutral-control";

export function MasterDefaultRolePermissionsSelector({
  disabled = false,
  error,
  modules,
  onChange,
  selectedSystems,
}: MasterDefaultRolePermissionsSelectorProps) {
  // Active tab: ALL_SYSTEMS_TAB or specific system code
  const [activeTab, setActiveTab] = useState<string>(ALL_SYSTEMS_TAB);
  const [isMinimized, setIsMinimized] = useState(false);
  const [collapsedSystemCodes, setCollapsedSystemCodes] = useState<ReadonlySet<string>>(new Set());

  function toggleSystemCollapsed(systemCode: string) {
    setCollapsedSystemCodes((prev) => {
      const next = new Set(prev);
      if (!next.delete(systemCode)) next.add(systemCode);
      return next;
    });
  }

  // Ensure activeTab is valid
  const effectiveActiveTab = useMemo(() => {
    if (selectedSystems.length <= 1) return selectedSystems[0]?.code ?? ALL_SYSTEMS_TAB;
    if (activeTab === ALL_SYSTEMS_TAB) return ALL_SYSTEMS_TAB;
    if (selectedSystems.some((s) => s.code === activeTab)) return activeTab;
    return ALL_SYSTEMS_TAB;
  }, [activeTab, selectedSystems]);

  const displayedSystems = useMemo(() => {
    if (effectiveActiveTab === ALL_SYSTEMS_TAB) {
      return selectedSystems;
    }
    return selectedSystems.filter((s) => s.code === effectiveActiveTab);
  }, [effectiveActiveTab, selectedSystems]);

  const allVisibleModules = useMemo(() => {
    return displayedSystems.flatMap((s) => s.modules);
  }, [displayedSystems]);

  const totalModulesAcrossAllSystems = useMemo(() => {
    return selectedSystems.flatMap((s) => s.modules);
  }, [selectedSystems]);

  const moduleMap = useMemo(() => {
    const map = new Map<string, MasterDefaultRoleModulePermission>();
    for (const m of modules) {
      map.set(m.moduleCode, m);
    }
    return map;
  }, [modules]);

  const allState = useMemo(() => {
    const totalPossible = allVisibleModules.reduce((acc, m) => acc + m.supportedActions.length, 0);
    const totalEnabled = allVisibleModules.reduce((acc, m) => {
      const mod = moduleMap.get(m.code);
      return acc + (mod ? mod.actions.length : 0);
    }, 0);

    return {
      checked: totalPossible > 0 && totalEnabled === totalPossible,
      isPartial: totalEnabled > 0 && totalEnabled < totalPossible,
    };
  }, [allVisibleModules, moduleMap]);

  function getColumnActionState(action: MasterDefaultRolePermissionAction) {
    const eligibleModules = allVisibleModules.filter((sm) => sm.supportedActions.includes(action));
    const enabledCount = eligibleModules.filter((sm) => {
      const mod = moduleMap.get(sm.code);
      return mod?.actions.includes(action);
    }).length;

    return {
      checked: eligibleModules.length > 0 && enabledCount === eligibleModules.length,
      isPartial: enabledCount > 0 && enabledCount < eligibleModules.length,
    };
  }

  if (selectedSystems.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-darknavy/20 bg-darknavy/[0.015] p-8 text-center">
        <Layers3 className="mx-auto h-8 w-8 text-darknavy/30" aria-hidden="true" />
        <h4 className="mt-2 text-sm font-semibold text-darknavy">No Systems Selected</h4>
        <p className="mt-1 text-xs text-darknavy/55">
          Select one or more systems above to view and configure their modules and permissions.
        </p>
      </div>
    );
  }

  function handleToggleVisibleModules() {
    if (disabled) return;
    if (allState.checked) {
      // Deselect all visible modules
      const visibleCodes = new Set(allVisibleModules.map((m) => m.code));
      onChange(modules.filter((m) => !visibleCodes.has(m.moduleCode)));
    } else {
      // Select all visible modules with all their supported actions
      const existingNonVisible = modules.filter((m) => !allVisibleModules.some((vm) => vm.code === m.moduleCode));
      const newlySelected: MasterDefaultRoleModulePermission[] = allVisibleModules.map((sm) => ({
        moduleId: sm.id,
        moduleCode: sm.code,
        moduleName: sm.name,
        systemCode: sm.systemCode,
        actions: [...sm.supportedActions],
      }));
      onChange([...existingNonVisible, ...newlySelected]);
    }
  }

  function handleToggleModule(moduleOption: MasterSystemModuleOption) {
    if (disabled) return;
    const existing = moduleMap.get(moduleOption.code);
    const isFullyChecked = existing && existing.actions.length === moduleOption.supportedActions.length;

    if (isFullyChecked) {
      // Deselect module entirely
      onChange(modules.filter((m) => m.moduleCode !== moduleOption.code));
    } else {
      // Grant all supported actions for this module
      const newModule: MasterDefaultRoleModulePermission = {
        moduleId: moduleOption.id,
        moduleCode: moduleOption.code,
        moduleName: moduleOption.name,
        systemCode: moduleOption.systemCode,
        actions: [...moduleOption.supportedActions],
      };
      const otherModules = modules.filter((m) => m.moduleCode !== moduleOption.code);
      onChange([...otherModules, newModule]);
    }
  }

  function handleToggleAction(moduleOption: MasterSystemModuleOption, action: MasterDefaultRolePermissionAction) {
    if (disabled) return;
    const existing = moduleMap.get(moduleOption.code);

    if (!existing) {
      const newModule: MasterDefaultRoleModulePermission = {
        moduleId: moduleOption.id,
        moduleCode: moduleOption.code,
        moduleName: moduleOption.name,
        systemCode: moduleOption.systemCode,
        actions: [action],
      };
      onChange([...modules, newModule]);
      return;
    }

    const hasAction = existing.actions.includes(action);
    let updatedActions: MasterDefaultRolePermissionAction[];

    if (hasAction) {
      updatedActions = existing.actions.filter((a) => a !== action);
    } else {
      updatedActions = [...existing.actions, action];
    }

    if (updatedActions.length === 0) {
      onChange(modules.filter((m) => m.moduleCode !== moduleOption.code));
    } else {
      onChange(modules.map((m) => (m.moduleCode === moduleOption.code ? { ...m, actions: updatedActions } : m)));
    }
  }

  function handleToggleColumnAction(action: MasterDefaultRolePermissionAction) {
    if (disabled) return;
    const colState = getColumnActionState(action);

    if (colState.checked) {
      // Remove this action from visible modules
      const visibleCodes = new Set(allVisibleModules.map((m) => m.code));
      const updated = modules
        .map((m) => {
          if (!visibleCodes.has(m.moduleCode)) return m;
          return {
            ...m,
            actions: m.actions.filter((a) => a !== action),
          };
        })
        .filter((m) => m.actions.length > 0);
      onChange(updated);
    } else {
      // Add this action to all eligible visible modules
      const eligibleModules = allVisibleModules.filter((sm) => sm.supportedActions.includes(action));
      const newModules = [...modules];
      for (const sm of eligibleModules) {
        const existingIndex = newModules.findIndex((m) => m.moduleCode === sm.code);
        if (existingIndex >= 0) {
          if (!newModules[existingIndex].actions.includes(action)) {
            newModules[existingIndex] = {
              ...newModules[existingIndex],
              actions: [...newModules[existingIndex].actions, action],
            };
          }
        } else {
          newModules.push({
            moduleId: sm.id,
            moduleCode: sm.code,
            moduleName: sm.name,
            systemCode: sm.systemCode,
            actions: [action],
          });
        }
      }
      onChange(newModules);
    }
  }

  return (
    <div className="grid gap-3">
      {/* Top Header & Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-darknavy/10 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-darknavy/65" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-darknavy">System Modules & Permissions</h3>
          </div>
          <p className="mt-0.5 text-xs text-darknavy/55">
            Select the modules and configure specific permission actions allowed for this default role across {selectedSystems.length}{" "}
            {selectedSystems.length === 1 ? "system" : "systems"}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleVisibleModules}
            disabled={disabled || allVisibleModules.length === 0}
            className={joinClasses(
              "rounded-md border px-3 py-1.5 text-xs font-semibold transition",
              allState.checked
                ? "border-darknavy/15 bg-darknavy/5 text-darknavy hover:bg-darknavy/10"
                : "border-skyblue bg-skyblue/10 text-darknavy hover:bg-skyblue/20",
              disabled && "pointer-events-none opacity-50",
            )}
          >
            {allState.checked ? "Deselect All" : "Select All Modules"}
          </button>
          <span className="rounded bg-darknavy/8 px-2 py-1 text-xs font-semibold text-darknavy/70">
            {modules.length} of {totalModulesAcrossAllSystems.length} selected
          </span>
          <button
            type="button"
            onClick={() => setIsMinimized((prev) => !prev)}
            aria-expanded={!isMinimized}
            className="inline-flex items-center gap-1 rounded-md border border-darknavy/15 px-2.5 py-1.5 text-xs font-semibold text-darknavy transition hover:bg-darknavy/5"
          >
            {isMinimized ? (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isMinimized ? "Expand" : "Minimize"}
          </button>
        </div>
      </div>

      {error ? (
        <p className="text-xs font-semibold text-coralpink" role="alert">
          {error}
        </p>
      ) : null}

      {isMinimized ? null : (
        <>
          {/* System Tabs if multiple systems are chosen */}
          {selectedSystems.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-darknavy/10 bg-darknavy/[0.02] p-1.5">
              <button
                type="button"
                onClick={() => setActiveTab(ALL_SYSTEMS_TAB)}
                className={joinClasses(
                  "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition",
                  effectiveActiveTab === ALL_SYSTEMS_TAB
                    ? "bg-white text-darknavy shadow-xs border border-darknavy/10"
                    : "text-darknavy/60 hover:text-darknavy hover:bg-white/50",
                )}
              >
                <span>All Systems</span>
                <span className="rounded bg-darknavy/8 px-1.5 py-0.5 text-[10px] font-bold text-darknavy/65">
                  {modules.length} / {totalModulesAcrossAllSystems.length}
                </span>
              </button>

              {selectedSystems.map((system) => {
                const systemModuleCodes = new Set(system.modules.map((m) => m.code));
                const enabledInSystem = modules.filter((m) => systemModuleCodes.has(m.moduleCode)).length;
                const isTabActive = effectiveActiveTab === system.code;

                return (
                  <button
                    key={system.code}
                    type="button"
                    onClick={() => setActiveTab(system.code)}
                    className={joinClasses(
                      "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition",
                      isTabActive
                        ? "bg-white text-darknavy shadow-xs border border-darknavy/10"
                        : "text-darknavy/60 hover:text-darknavy hover:bg-white/50",
                    )}
                  >
                    <span>{system.name}</span>
                    <span
                      className={joinClasses(
                        "rounded px-1.5 py-0.5 text-[10px] font-bold",
                        enabledInSystem > 0 ? "bg-skyblue/20 text-darknavy" : "bg-darknavy/8 text-darknavy/50",
                      )}
                    >
                      {enabledInSystem} / {system.modules.length}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Responsive Desktop Table with Header Action Buttons */}
          <div className="hidden max-w-full overflow-hidden rounded-lg border border-darknavy/10 bg-white md:block shadow-xs">
            <div className="max-h-[70vh] overflow-auto">
              <table className="w-full min-w-[62rem] table-fixed border-collapse text-left">
                <colgroup>
                  <col className="w-[18rem]" />
                  <col className="w-[5.5rem]" />
                  {MasterDefaultRolePermissionActions.map((action) => (
                    <col key={action.value} className="w-[6.25rem]" />
                  ))}
                </colgroup>
                <thead className="sticky top-0 z-10 bg-white shadow-[inset_0_-1px_0_rgb(0_0_0/0.08)] text-[11px] font-semibold uppercase tracking-[0.16em] text-darknavy/45">
                  <tr>
                    <th className="px-4 py-3">Module</th>
                    <th className="px-2 py-3 text-center">
                      <HeaderPermissionButton
                        checked={allState.checked}
                        disabled={disabled}
                        isPartial={allState.isPartial}
                        label="ALL"
                        onClick={handleToggleVisibleModules}
                      />
                    </th>
                    {MasterDefaultRolePermissionActions.map((action) => {
                      const colState = getColumnActionState(action.value);
                      return (
                        <th key={action.value} className="px-2 py-3 text-center">
                          <HeaderPermissionButton
                            checked={colState.checked}
                            disabled={disabled}
                            isPartial={colState.isPartial}
                            label={action.label}
                            onClick={() => handleToggleColumnAction(action.value)}
                          />
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-darknavy/8 text-sm">
                  {displayedSystems.map((system) => (
                    <Fragment key={system.code}>
                      {displayedSystems.length > 1 ? (
                        <tr className="bg-darknavy/[0.03]">
                          <td
                            colSpan={2 + MasterDefaultRolePermissionActions.length}
                            className="px-4 py-2 text-xs font-bold text-darknavy/75 uppercase tracking-wider"
                          >
                            <button
                              type="button"
                              onClick={() => toggleSystemCollapsed(system.code)}
                              aria-expanded={!collapsedSystemCodes.has(system.code)}
                              className="flex w-full items-center gap-2 text-left uppercase"
                            >
                              {collapsedSystemCodes.has(system.code) ? (
                                <ChevronRight className="h-3.5 w-3.5 text-darknavy/50" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5 text-darknavy/50" aria-hidden="true" />
                              )}
                              <Layers3 className="h-3.5 w-3.5 text-skyblue" />
                              <span>{system.name}</span>
                              <span className="font-normal text-darknavy/50 lowercase">({system.modules.length} modules)</span>
                            </button>
                          </td>
                        </tr>
                      ) : null}

                      {(collapsedSystemCodes.has(system.code) ? [] : system.modules).map((moduleOption) => {
                        const currentModule = moduleMap.get(moduleOption.code);
                        const enabledCount = currentModule ? currentModule.actions.length : 0;
                        const totalCount = moduleOption.supportedActions.length;
                        const isChecked = enabledCount === totalCount && totalCount > 0;
                        const isPartial = enabledCount > 0 && enabledCount < totalCount;

                        return (
                          <tr
                            key={moduleOption.code}
                            className={joinClasses(
                              "transition border-t border-darknavy/8",
                              enabledCount > 0 ? "bg-white" : "bg-darknavy/[0.01]",
                            )}
                          >
                            <td className="px-4 py-3">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-darknavy">{moduleOption.name}</span>
                                  <span className="rounded bg-darknavy/6 px-1.5 py-0.5 text-[10px] font-bold text-darknavy/50">
                                    {moduleOption.code}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-xs text-darknavy/45">
                                  {enabledCount} of {totalCount} enabled
                                </p>
                              </div>
                            </td>

                            {/* Module ALL Check Cell */}
                            <td className="px-2 py-3 text-center">
                              <PermissionCheckCell
                                checked={isChecked}
                                disabled={disabled}
                                isPartial={isPartial}
                                label={`All permissions for ${moduleOption.name}`}
                                onChange={() => handleToggleModule(moduleOption)}
                              />
                            </td>

                            {/* Individual Action Cells */}
                            {MasterDefaultRolePermissionActions.map((action) => {
                              const isSupported = moduleOption.supportedActions.includes(action.value);
                              const isActionActive = currentModule?.actions.includes(action.value) ?? false;

                              if (!isSupported) {
                                return (
                                  <td
                                    key={action.value}
                                    className="px-2 py-3 text-center text-darknavy/25"
                                    title="Action not supported for this module"
                                  >
                                    —
                                  </td>
                                );
                              }

                              return (
                                <td key={action.value} className="px-2 py-3 text-center">
                                  <PermissionCheckCell
                                    checked={isActionActive}
                                    disabled={disabled}
                                    label={`${moduleOption.name} ${action.label}`}
                                    onChange={() => handleToggleAction(moduleOption, action.value)}
                                  />
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / Tablet Cards View */}
          <div className="grid gap-3 md:hidden">
            {displayedSystems.map((system) => (
              <div key={system.code} className="grid gap-2">
                {displayedSystems.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => toggleSystemCollapsed(system.code)}
                    aria-expanded={!collapsedSystemCodes.has(system.code)}
                    className="flex items-center gap-2 px-1 pt-2 text-left"
                  >
                    {collapsedSystemCodes.has(system.code) ? (
                      <ChevronRight className="h-4 w-4 text-darknavy/50" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-darknavy/50" aria-hidden="true" />
                    )}
                    <Layers3 className="h-4 w-4 text-skyblue" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-darknavy/70">{system.name}</h4>
                  </button>
                ) : null}

                {(collapsedSystemCodes.has(system.code) ? [] : system.modules).map((moduleOption) => {
                  const currentModule = moduleMap.get(moduleOption.code);
                  const enabledCount = currentModule ? currentModule.actions.length : 0;
                  const totalCount = moduleOption.supportedActions.length;
                  const isChecked = enabledCount === totalCount && totalCount > 0;
                  const isPartial = enabledCount > 0 && enabledCount < totalCount;

                  return (
                    <div
                      key={moduleOption.code}
                      className={joinClasses(
                        "rounded-lg border bg-white p-3 shadow-xs",
                        enabledCount > 0 ? "border-skyblue/60 ring-1 ring-skyblue/20" : "border-darknavy/10",
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-darknavy">{moduleOption.name}</span>
                            <span className="rounded bg-darknavy/8 px-1.5 py-0.5 text-[10px] font-bold text-darknavy/60">
                              {moduleOption.code}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-darknavy/50">
                            {enabledCount} of {totalCount} enabled
                          </p>
                        </div>

                        <PermissionCheckCell
                          checked={isChecked}
                          disabled={disabled}
                          isPartial={isPartial}
                          label={`All permissions for ${moduleOption.name}`}
                          onChange={() => handleToggleModule(moduleOption)}
                        />
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                        {MasterDefaultRolePermissionActions.map((action) => {
                          const isSupported = moduleOption.supportedActions.includes(action.value);
                          if (!isSupported) return null;

                          const isActionActive = currentModule?.actions.includes(action.value) ?? false;

                          return (
                            <button
                              key={action.value}
                              type="button"
                              disabled={disabled}
                              onClick={() => handleToggleAction(moduleOption, action.value)}
                              className={joinClasses(
                                "flex items-center justify-between rounded border px-2 py-1.5 text-xs font-semibold transition",
                                isActionActive ? ACTIVE_CONTROL_CLASS : "border-darknavy/10 bg-white text-darknavy/50",
                              )}
                            >
                              <span>{action.label}</span>
                              {isActionActive ? <Check className="h-3 w-3 stroke-[3]" /> : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function HeaderPermissionButton({
  checked,
  disabled,
  isPartial,
  label,
  onClick,
}: {
  checked: boolean;
  disabled: boolean;
  isPartial?: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={[
        "inline-flex h-8 min-w-8 items-center justify-center rounded-md border px-2.5 text-center text-[11px] font-semibold uppercase leading-none tracking-[0.16em] transition",
        checked
          ? ACTIVE_CONTROL_CLASS
          : isPartial
            ? "border-amber-500/35 bg-amber-500/12 text-amber-500"
            : "border-darknavy/10 bg-white text-darknavy/55 hover:border-darknavy/25 hover:bg-darknavy/[0.02]",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-pressed={checked}
      title={`Toggle all ${label}`}
    >
      <span className="block max-w-full truncate">{label}</span>
    </button>
  );
}

function PermissionCheckCell({
  checked,
  disabled,
  isPartial,
  label,
  onChange,
}: {
  checked: boolean;
  disabled: boolean;
  isPartial?: boolean;
  label: string;
  onChange: () => void;
}) {
  return (
    <label
      className={[
        "relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border align-middle leading-none transition",
        checked
          ? ACTIVE_CONTROL_CLASS
          : isPartial
            ? "border-amber-500/35 bg-amber-500/12 text-amber-500"
            : "border-darknavy/10 bg-white text-darknavy/30 hover:border-darknavy/25 hover:bg-darknavy/[0.02]",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
      ]
        .filter(Boolean)
        .join(" ")}
      title={label}
    >
      <input type="checkbox" checked={checked} disabled={disabled} onChange={onChange} aria-label={label} className="sr-only" />
      <Check className={["h-4 w-4 shrink-0 stroke-[2.5]", checked || isPartial ? "opacity-100" : "opacity-0"].join(" ")} />
    </label>
  );
}
