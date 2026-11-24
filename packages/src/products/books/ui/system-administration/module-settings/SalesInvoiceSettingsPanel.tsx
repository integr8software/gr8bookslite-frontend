"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import type { ModuleSettingsBranchResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import {
  ModuleSettingsChoiceInputClassName,
  ModuleSettingsChoiceLabelClassName,
} from "@gr8books/frontend/products/books/constants/system-administration/module-settings/ModuleSettingsConstants";
import { ModuleSettingsQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsQueryKeys";
import {
  DefaultSalesInvoiceSettings,
  fetchModuleSettings,
  saveSalesInvoiceSettings,
  type SalesInvoiceSettings,
} from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { ModuleSettingsBranchScopeSelect } from "@gr8books/frontend/products/books/ui/system-administration/module-settings/ModuleSettingsBranchScopeSelect";

const card = "min-w-0 rounded-lg border border-darknavy/15 bg-white p-3 sm:p-5";

/** Module Settings registry entry: owns the branch scope and loads the settings for it. */
export function SalesInvoiceSettingsRegistryPanel({ branches }: { branches: ModuleSettingsBranchResponseDto[] }) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const [branchId, setBranchId] = useState<number | null>(null);
  const query = useQuery({ queryKey: ModuleSettingsQueryKeys.settings(companyId, branchId), queryFn: () => fetchModuleSettings(branchId) });

  if (query.isPending) return <div className="p-6">Loading Sales Invoice settings...</div>;
  if (query.error) return <div className="p-6">{getApiErrorMessage(query.error, "Could not load Sales Invoice settings.")}</div>;
  return (
    <>
      {branches.length === 0 && (
        <p className="px-3 pb-2 text-sm text-darknavy/60">No branches are set up. These Sales Invoice settings apply to the whole company.</p>
      )}
      <SalesInvoiceSettingsPanel
        key={branchId ?? "company"}
        branchId={branchId}
        branchScope={<ModuleSettingsBranchScopeSelect branches={branches} value={branchId} onChange={setBranchId} />}
        savedSettings={query.data.salesInvoice}
        // The panel invalidates the Module Settings queries after saving, which refreshes savedSettings.
        onSaved={() => undefined}
      />
    </>
  );
}

export function SalesInvoiceSettingsPanel({
  branchId,
  branchScope,
  savedSettings,
  onSaved,
}: {
  branchId: number | null;
  branchScope: React.ReactNode;
  savedSettings: SalesInvoiceSettings;
  onSaved: (settings: SalesInvoiceSettings) => void;
}) {
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState<SalesInvoiceSettings>(savedSettings);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(settings) !== JSON.stringify(savedSettings);

  async function save() {
    setSaving(true);
    try {
      const saved = await saveSalesInvoiceSettings(settings, branchId);
      setSettings(saved);
      onSaved(saved);
      await queryClient.invalidateQueries({ queryKey: ModuleSettingsQueryKeys.all });
      toast.success("Sales Invoice settings saved.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold">Sales Invoice Settings</h2>
          <p className="text-sm text-darknavy/60">Configure payment terms, VAT and line discount rules for Sales Invoices.</p>
        </div>
        {branchScope}
      </div>
      <div className={card}>
        <h3 className="font-semibold">Payment Terms</h3>
        <p className="mt-1 text-sm text-darknavy/60">
          Terms default from the first linked Delivery Receipt, or from the customer when no Delivery Receipt is linked.
        </p>
        <div className="mt-4">
          <label className={ModuleSettingsChoiceLabelClassName}>
            <input
              type="checkbox"
              className={ModuleSettingsChoiceInputClassName}
              checked={settings.allowTermsOverride}
              onChange={(event) => setSettings({ ...settings, allowTermsOverride: event.target.checked })}
            />
            <span className="min-w-0">Allow payment terms override</span>
          </label>
        </div>
        <p className="mt-2 text-xs text-darknavy/60">When off, users cannot change the defaulted terms on a Sales Invoice.</p>
      </div>
      <div className={card}>
        <h3 className="font-semibold">VAT</h3>
        <p className="mt-1 text-sm text-darknavy/60">
          VAT is resolved per line: company VAT status, then the customer&apos;s Output VAT (VAT Exempt / Zero Rated), then the item VAT type.
        </p>
        <fieldset className="mt-4 grid gap-2">
          <legend className="text-sm font-semibold">Company VAT registration</legend>
          {[
            { value: true, label: "VAT-registered", hint: "Output VAT is charged on VATable items." },
            { value: false, label: "Non-VAT", hint: "No output VAT on any Sales Invoice line." },
          ].map((option) => (
            <label key={option.label} className={ModuleSettingsChoiceLabelClassName}>
              <input
                type="radio"
                name="sales-invoice-vat-registration"
                className={ModuleSettingsChoiceInputClassName}
                checked={settings.vatRegistered === option.value}
                onChange={() => setSettings({ ...settings, vatRegistered: option.value })}
              />
              <span className="min-w-0">
                {option.label}
                <span className="block text-xs text-darknavy/60">{option.hint}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="mt-4">
          <label className={ModuleSettingsChoiceLabelClassName}>
            <input
              type="checkbox"
              className={ModuleSettingsChoiceInputClassName}
              checked={settings.pricesVatInclusive}
              disabled={!settings.vatRegistered}
              onChange={(event) => setSettings({ ...settings, pricesVatInclusive: event.target.checked })}
            />
            <span className="min-w-0">Selling prices are VAT inclusive</span>
          </label>
        </div>
        <p className="mt-2 text-xs text-darknavy/60">
          Used when the customer&apos;s Default Tax Treatment is not &quot;Inclusive&quot;. Lines copied from a Sales Order keep their own setting.
        </p>
      </div>
      <div className={card}>
        <h3 className="font-semibold">Line Discounts</h3>
        <p className="mt-1 text-sm text-darknavy/60">
          Each line shows the discount type, rate and amount. Net, VAT and totals recompute from the discounted amount.
        </p>
        <div className="mt-4">
          <label className={ModuleSettingsChoiceLabelClassName}>
            <input
              type="checkbox"
              className={ModuleSettingsChoiceInputClassName}
              checked={settings.allowManualDiscounts}
              onChange={(event) => setSettings({ ...settings, allowManualDiscounts: event.target.checked })}
            />
            <span className="min-w-0">Allow manual line discounts</span>
          </label>
          <p className="mt-1 text-xs text-darknavy/60">
            When off, a discount can only be picked from Discount Maintenance, and discounts copied from a Sales Order are locked.
          </p>
        </div>
        <label className="mt-4 grid max-w-xs gap-1 text-sm" htmlFor="sales-invoice-max-line-discount">
          <span className="font-semibold">Max line discount %</span>
          <input
            id="sales-invoice-max-line-discount"
            type="number"
            min={0}
            max={100}
            step="0.01"
            className="rounded-md border border-darknavy/25 px-3 py-2"
            value={settings.maxLineDiscountPercent}
            onChange={(event) =>
              setSettings({ ...settings, maxLineDiscountPercent: Math.min(Math.max(Number(event.target.value) || 0, 0), 100) })
            }
          />
          <span className="text-xs text-darknavy/60">0 means no limit.</span>
        </label>
      </div>
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <div className="grid w-full gap-2 sm:flex sm:w-auto sm:flex-wrap">
          <button
            type="button"
            className="rounded-md border border-darknavy/25 px-4 py-2 text-sm"
            onClick={() => setSettings({ ...DefaultSalesInvoiceSettings })}
          >
            Reset to Defaults
          </button>
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={() => void save()}
            className={`${moduleHeaderActionClassNames.primary} module-settings-save-button disabled:cursor-not-allowed disabled:opacity-55`}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </>
  );
}
