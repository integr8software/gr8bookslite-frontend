"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { ModuleSettingsQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsQueryKeys";
import { fetchModuleSettings } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { ModuleSettingsRegistry } from "@gr8books/frontend/products/books/ui/system-administration/module-settings/ModuleSettingsRegistry";

const card = "min-w-0 rounded-lg border border-darknavy/15 bg-white p-3 sm:p-5";

/** Shared Module Settings shell: module discovery and navigation; each module renders its own settings panel. */
export function ModuleSettingsPage() {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const [selectedCode, setSelectedCode] = useState("CA");
  const [searchTerm, setSearchTerm] = useState("");
  const query = useQuery({ queryKey: ModuleSettingsQueryKeys.settings(companyId, null), queryFn: () => fetchModuleSettings(null) });

  if (query.isPending) return <div className="p-6">Loading module settings...</div>;
  if (query.error) return <div className="p-6">{getApiErrorMessage(query.error, "Could not load module settings.")}</div>;
  const data = query.data;
  const activeCode = data.modules.some((module) => module.code === selectedCode) ? selectedCode : (data.modules[0]?.code ?? "");
  const selected = data.modules.find((module) => module.code === activeCode);
  const SettingsPanel = ModuleSettingsRegistry[activeCode];
  const visibleModules = data.modules.filter((module) => `${module.name} ${module.code}`.toLowerCase().includes(searchTerm.trim().toLowerCase()));

  return (
    <section className="module-settings-form grid min-h-0 min-w-0 gap-3 text-darknavy">
      <ModuleHeader variant="panel" title="Module Settings" titleAs="h1" description="Configure rules for each module." />
      <div className="grid min-w-0 grid-cols-1 items-stretch gap-3 xl:grid-cols-[240px_minmax(0,1fr)] xl:items-start">
        <nav
          className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border border-darknavy/10 bg-white xl:h-[min(38rem,calc(100dvh-15rem))] xl:contain-[size]"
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
              value={activeCode}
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
                aria-current={activeCode === module.code ? "true" : undefined}
                className={`mb-0.5 w-full px-3 py-2.5 text-left text-sm ${activeCode === module.code ? "bg-darknavy font-semibold text-white" : "hover:bg-darknavy/5"}`}
              >
                {module.name}
              </button>
            ))}
            {visibleModules.length === 0 && <p className="px-3 py-4 text-sm text-darknavy/60">No modules match your search.</p>}
          </div>
        </nav>
        <main className="min-w-0 space-y-3 rounded-lg border border-darknavy/10 bg-white p-3 sm:p-4">
          {SettingsPanel ? (
            <SettingsPanel branches={data.branches} />
          ) : (
            <div className={card}>
              <h2 className="text-lg font-semibold">{selected?.name}</h2>
              <p className="text-sm text-darknavy/60">No settings are available for this module yet.</p>
            </div>
          )}
        </main>
      </div>
    </section>
  );
}
