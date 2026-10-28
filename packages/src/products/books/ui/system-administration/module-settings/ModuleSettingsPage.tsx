"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
  fetchModuleSettings,
  saveCashAdvanceSettings,
  type CashAdvanceSettings,
  type ModuleSettingsData,
} from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";

const inputClass = "h-10 w-full rounded-md border border-darknavy/20 bg-white px-3 text-sm outline-none focus:border-darknavy";

export function ModuleSettingsPage() {
  const [data, setData] = useState<ModuleSettingsData | null>(null);
  const [settings, setSettings] = useState<CashAdvanceSettings | null>(null);
  const [selectedCode, setSelectedCode] = useState("CA");
  const [selectedBranchUnitId, setSelectedBranchUnitId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError("");
    fetchModuleSettings(selectedBranchUnitId)
      .then((result) => {
        if (!mounted) return;
        setData(result);
        setSettings(result.cashAdvance);
      })
      .catch((cause) => { if (mounted) setError(cause instanceof Error ? cause.message : "Could not load module settings."); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [selectedBranchUnitId]);

  const selected = data?.modules.find((module) => module.code === selectedCode);
  const dirty = settings && data && JSON.stringify(settings) !== JSON.stringify(data.cashAdvance);

  async function save() {
    if (!settings || !data) return;
    if (!Number.isInteger(settings.dueOffset) || settings.dueOffset < 1 || settings.dueOffset > 8760) {
      toast.error("Enter a due offset from 1 to 8760.");
      return;
    }
    if (settings.defaultLimit !== null && (!Number.isFinite(settings.defaultLimit) || settings.defaultLimit < 0)) {
      toast.error("Enter a valid default limit.");
      return;
    }
    setSaving(true);
    try {
      const saved = await saveCashAdvanceSettings(settings, selectedBranchUnitId);
      setData({ ...data, cashAdvance: saved });
      setSettings(saved);
      toast.success("Cash Advance settings saved.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="p-6">Loading module settings...</div>;
  if (error || !data || !settings) return <div className="p-6">{error || "Could not load module settings."}</div>;

  return (
    <section className="grid h-[calc(100vh-4rem)] min-h-0 gap-5 overflow-hidden text-darknavy">
      <ModuleHeader
        variant="panel"
        title="Module Settings"
        titleAs="h1"
        description="Configure rules for each module."
        actions={selectedCode === "CA" ? (
          <button type="button" className={moduleHeaderActionClassNames.primary} disabled={!dirty || saving} onClick={save}>
            {saving ? "Saving..." : "Save"}
          </button>
        ) : undefined}
      />
      <div className="grid min-h-0 grid-cols-1 gap-4 overflow-hidden lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="overflow-y-auto rounded-lg border border-darknavy/10 bg-white p-3">
          {data.modules.map((module) => (
            <button
              type="button"
              key={module.code}
              onClick={() => setSelectedCode(module.code)}
              className={`mb-1 w-full rounded-md px-3 py-2 text-left text-sm ${selectedCode === module.code ? "bg-darknavy text-white" : "hover:bg-darknavy/5"}`}
            >
              {module.name}
            </button>
          ))}
        </aside>
        <div className="overflow-y-auto rounded-lg border border-darknavy/10 bg-white p-6">
          <h2 className="mb-1 text-lg font-semibold">{selected?.name ?? "Module"}</h2>
          {selectedCode !== "CA" ? (
            <p className="text-sm text-darknavy/60">No settings are available for this module yet.</p>
          ) : (
            <div className="grid max-w-2xl gap-6">
              <label className="grid gap-1 text-sm font-medium">Settings scope
                <select className={inputClass} value={selectedBranchUnitId ?? ""} onChange={(event) => setSelectedBranchUnitId(event.target.value ? Number(event.target.value) : null)}>
                  <option value="">Company default</option>
                  {data.branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}{branch.code ? ` (${branch.code})` : ""}</option>)}
                </select>
              </label>
              <p className="text-sm text-darknavy/60">Branch settings override the company default for new Cash Advance submissions. Unsaved changes are discarded when switching scope.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1 text-sm font-medium">Date Needed offset
                  <input className={inputClass} type="number" min="1" max="8760" value={settings.dueOffset} onChange={(event) => setSettings({ ...settings, dueOffset: Number(event.target.value) })} />
                </label>
                <label className="grid gap-1 text-sm font-medium">Unit
                  <select className={inputClass} value={settings.dueOffsetUnit} onChange={(event) => setSettings({ ...settings, dueOffsetUnit: event.target.value as CashAdvanceSettings["dueOffsetUnit"] })}>
                    <option value="HOURS">Hours</option><option value="DAYS">Days</option>
                  </select>
                </label>
              </div>
              <p className="-mt-4 text-xs text-darknavy/60">Date Needed is calculated from the CA Date plus this offset. The default is 24 hours.</p>
              <label className="grid gap-1 text-sm font-medium">Default Cash Advance limit
                <input className={inputClass} type="number" min="0" step="0.01" placeholder="No default limit" value={settings.defaultLimit ?? ""} onChange={(event) => setSettings({ ...settings, defaultLimit: event.target.value === "" ? null : Number(event.target.value) })} />
              </label>
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" className="mt-1" checked={settings.allowPartyLimitOverride} onChange={(event) => setSettings({ ...settings, allowPartyLimitOverride: event.target.checked })} />
                <span>Use a party’s Cash Advance limit when one is set</span>
              </label>
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" className="mt-1" checked={settings.allowConcurrentRequests} onChange={(event) => setSettings({ ...settings, allowConcurrentRequests: event.target.checked })} />
                <span>Allow another request while a Cash Advance is in progress</span>
              </label>
              <p className="text-xs text-darknavy/60">The limit includes the requested amount and other active Cash Advances for the same party. Leave the default limit blank for no company-wide limit.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
