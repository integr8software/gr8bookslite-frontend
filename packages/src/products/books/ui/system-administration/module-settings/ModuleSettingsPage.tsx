"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { ModuleSettingsQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsQueryKeys";
import { CashAdvanceRefundDocumentOptions } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { CashAdvanceRefundDocumentTypesSchema } from "@gr8books/frontend/products/books/validations/system-administration/module-settings/ModuleSettingsValidation";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
  fetchModuleSettings,
  saveCashAdvanceSettings,
  type CashAdvanceSettings,
  type ModuleSettingsData,
} from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";

const inputClass = "h-10 w-full rounded-none border border-darknavy/70 bg-white px-3 text-sm outline-none focus:border-darknavy";

export function ModuleSettingsPage() {
  const queryClient = useQueryClient();
  const [data, setData] = useState<ModuleSettingsData | null>(null);
  const [settings, setSettings] = useState<CashAdvanceSettings | null>(null);
  const [selectedCode, setSelectedCode] = useState("CA");
  const [searchTerm, setSearchTerm] = useState("");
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
        setSelectedCode((current) => result.modules.some((module) => module.code === current) ? current : result.modules[0]?.code ?? "");
      })
      .catch((cause) => { if (mounted) setError(cause instanceof Error ? cause.message : "Could not load module settings."); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [selectedBranchUnitId]);

  const selected = data?.modules.find((module) => module.code === selectedCode);
  const visibleModules = data?.modules.filter((module) => `${module.name} ${module.code}`.toLowerCase().includes(searchTerm.trim().toLowerCase())) ?? [];
  const dirty = settings && data && JSON.stringify(settings) !== JSON.stringify(data.cashAdvance);

  async function save() {
    if (!settings || !data) return;
    const refundDocumentTypes = CashAdvanceRefundDocumentTypesSchema.safeParse(settings.allowedRefundDocumentTypes);
    if (!refundDocumentTypes.success) {
      toast.error(refundDocumentTypes.error.issues[0].message);
      return;
    }
    if (!Number.isInteger(settings.dueOffset) || settings.dueOffset < 1 || settings.dueOffset > 8760) {
      toast.error("Enter a due offset from 1 to 8760.");
      return;
    }
    if (!Number.isInteger(settings.defaultLiquidationDueDays) || (settings.defaultLiquidationDueDays ?? -1) < 0 || (settings.defaultLiquidationDueDays ?? 3651) > 3650) {
      toast.error("Enter a default Due Date offset from 0 to 3650 days.");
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

  if (loading) return <div className="p-6">Loading module settings...</div>;
  if (error || !data || !settings) return <div className="p-6">{error || "Could not load module settings."}</div>;

  return (
    <section className="grid h-[calc(100vh-4rem)] min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-5 overflow-hidden text-darknavy">
      <ModuleHeader
        variant="panel"
        title="Module Settings"
        titleAs="h1"
        description="Configure rules for each module."
        actions={selected?.code === "CA" ? (
          <button type="button" className={moduleHeaderActionClassNames.primary} disabled={!dirty || saving} onClick={save}>
            {saving ? "Saving..." : "Save"}
          </button>
        ) : undefined}
      />
      <div className="grid min-h-0 grid-cols-1 gap-4 overflow-hidden lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-darknavy/10 bg-white">
          <div className="shrink-0 border-b border-darknavy/10 p-3">
            <div className="mb-2 flex items-center justify-between gap-2 px-1">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-darknavy/70">Available modules</h2>
              <span className="text-xs tabular-nums text-darknavy/50">{data.modules.length}</span>
            </div>
            <label className="flex items-center gap-2 border border-darknavy/70 bg-white px-3 focus-within:border-darknavy focus-within:ring-1 focus-within:ring-darknavy">
              <Search className="h-4 w-4 shrink-0 text-darknavy/60" aria-hidden="true" />
              <input type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search modules" aria-label="Search modules" className="h-10 min-w-0 flex-1 rounded-none bg-transparent text-sm outline-none placeholder:text-darknavy/50" />
            </label>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2" aria-label="Available modules">
            {visibleModules.map((module) => (
              <button
                type="button"
                key={module.code}
                onClick={() => setSelectedCode(module.code)}
                aria-current={selectedCode === module.code ? "true" : undefined}
                className={`mb-0.5 w-full rounded-none px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-skyblue ${selectedCode === module.code ? "bg-darknavy font-semibold text-white" : "text-darknavy hover:bg-darknavy/5"}`}
              >
                {module.name}
              </button>
            ))}
            {visibleModules.length === 0 ? <p className="px-3 py-4 text-sm text-darknavy/60">{searchTerm.trim() ? "No modules match your search." : "No modules are available in this company's subscription."}</p> : null}
          </div>
        </aside>
        <div className="min-w-0 overflow-y-auto rounded-lg border border-darknavy/10 bg-white p-6">
          <h2 className="mb-1 text-lg font-semibold">{selected?.name ?? "Module Settings"}</h2>
          {!selected ? (
            <p className="text-sm text-darknavy/60">No subscribed module is available to configure.</p>
          ) : selectedCode !== "CA" ? (
            <p className="text-sm text-darknavy/60">No settings are available for this module yet.</p>
          ) : (
            <div className="grid gap-6 xl:grid-cols-2">
              <div className="grid gap-2 xl:col-span-2">
                <label className="grid gap-1 text-sm font-medium">Settings scope
                  <select className={inputClass} value={selectedBranchUnitId ?? ""} onChange={(event) => setSelectedBranchUnitId(event.target.value ? Number(event.target.value) : null)}>
                    <option value="">Company default</option>
                    {data.branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}{branch.code ? ` (${branch.code})` : ""}</option>)}
                  </select>
                </label>
                <p className="text-sm text-darknavy/60">Branch settings override the company default. Return settings apply when creating a new return receipt. Unsaved changes are discarded when switching scope.</p>
              </div>
              <div className="grid min-w-0 content-start gap-6">
                <label className="flex items-center gap-3 text-sm">
                  <input type="checkbox" className="h-4 w-4 shrink-0 accent-darknavy" checked={settings.autoCloseEnabled} aria-describedby="cash-advance-auto-close-help" onChange={(event) => setSettings({ ...settings, autoCloseEnabled: event.target.checked })} />
                  <span>Auto Close Cash Advance</span>
                </label>
                <p id="cash-advance-auto-close-help" className="-mt-4 text-xs text-darknavy/60">On by default. Closes the Cash Advance after liquidation and any required refund or reimbursement reconcile. Turn it off to use Close Cash Advance manually.</p>
                <label className="grid gap-1 text-sm font-medium">Journal Voucher release handling
                  <select className={inputClass} value={settings.journalVoucherReleaseMode} onChange={(event) => setSettings({ ...settings, journalVoucherReleaseMode: event.target.value as CashAdvanceSettings["journalVoucherReleaseMode"] })}>
                    <option value="COMBINED">Allow combined releases (default)</option>
                    <option value="SEPARATE">Require a separate JV per release</option>
                  </select>
                </label>
                <p className="-mt-4 text-xs text-darknavy/60">The Cash Advance picker combines available releases by default. Separate mode prompts for one CV or DV and blocks multi-release JVs. Existing posted JVs are unchanged.</p>
                <label className="flex items-center gap-3 text-sm">
                  <input type="checkbox" className="h-4 w-4 shrink-0 accent-darknavy" checked={settings.approvalAmountEnabled ?? false} onChange={(event) => setSettings({ ...settings, approvalAmountEnabled: event.target.checked })} />
                  <span>Approval of Amount</span>
                </label>
                <p className="-mt-4 text-xs text-darknavy/60">Off by default. Enable this to let approvers authorize an amount for each employee row. When off, approval uses the requested amounts.</p>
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
                <label className="grid gap-1 text-sm font-medium">Default Due Date (days after CA Date)
                  <input className={inputClass} type="number" min="0" max="3650" value={settings.defaultLiquidationDueDays ?? 7} onChange={(event) => setSettings({ ...settings, defaultLiquidationDueDays: Number(event.target.value) })} />
                </label>
                <p className="-mt-4 text-xs text-darknavy/60">Used when the employee has no Liquidation Term. The Due Date can then be edited on the Cash Advance.</p>
                <label className="flex items-center gap-3 text-sm">
                  <input type="checkbox" className="h-4 w-4 shrink-0 accent-darknavy" checked={settings.allowLiquidationTermOverride} onChange={(event) => setSettings({ ...settings, allowLiquidationTermOverride: event.target.checked })} />
                  <span>Allow overriding the employee Liquidation Term</span>
                </label>
              </div>
              <div className="grid min-w-0 content-start gap-6">
                <label className="grid gap-1 text-sm font-medium">Default Cash Advance limit
                  <input className={inputClass} type="number" min="0" step="0.01" placeholder="No default limit" value={settings.defaultLimit ?? ""} onChange={(event) => setSettings({ ...settings, defaultLimit: event.target.value === "" ? null : Number(event.target.value) })} />
                </label>
                <label className="flex items-center gap-3 text-sm">
                  <input type="checkbox" className="h-4 w-4 shrink-0 accent-darknavy" checked={settings.allowPartyLimitOverride} onChange={(event) => setSettings({ ...settings, allowPartyLimitOverride: event.target.checked })} />
                  <span>Use a party’s Cash Advance limit when one is set</span>
                </label>
                <label className="flex items-center gap-3 text-sm">
                  <input type="checkbox" className="h-4 w-4 shrink-0 accent-darknavy" checked={settings.allowConcurrentRequests} onChange={(event) => setSettings({ ...settings, allowConcurrentRequests: event.target.checked })} />
                  <span>Allow another request while a Cash Advance is in progress</span>
                </label>
                <fieldset className="grid min-w-0 gap-3" aria-describedby="cash-advance-return-modules-help">
                  <legend className="mb-3 text-sm font-medium">Allowed receipt modules for unused advance returns *</legend>
                  {CashAdvanceRefundDocumentOptions.map((option) => (
                    <label key={option.value} className="flex items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        className="h-4 w-4 shrink-0 accent-darknavy"
                        checked={settings.allowedRefundDocumentTypes.includes(option.value)}
                        disabled={saving || (settings.allowedRefundDocumentTypes.length === 1 && settings.allowedRefundDocumentTypes.includes(option.value))}
                        onChange={(event) => setSettings({
                          ...settings,
                          allowedRefundDocumentTypes: event.target.checked
                            ? [...settings.allowedRefundDocumentTypes, option.value]
                            : settings.allowedRefundDocumentTypes.filter((type) => type !== option.value),
                        })}
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                  <p id="cash-advance-return-modules-help" className="text-xs text-darknavy/60">Select one, two, or all three receipt modules. At least one must remain selected.</p>
                </fieldset>
                <label className="flex items-center gap-3 text-sm">
                  <input type="checkbox" className="h-4 w-4 shrink-0 accent-darknavy" checked={settings.allowMultipleRefundDestinations ?? false} onChange={(event) => setSettings({ ...settings, allowMultipleRefundDestinations: event.target.checked })} />
                  <span>Allow partial unused advance returns across the selected receipt modules</span>
                </label>
                <p className="-mt-4 text-xs text-darknavy/60">Off by default. The first refund selects the receipt module for subsequent partial returns. Enable this to split returns across the allowed receipt modules. Post each pending receipt before creating the next return.</p>
                <p className="text-xs text-darknavy/60">The limit includes the requested amount and other active Cash Advances for the same party. Leave the default limit blank for no company-wide limit.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
