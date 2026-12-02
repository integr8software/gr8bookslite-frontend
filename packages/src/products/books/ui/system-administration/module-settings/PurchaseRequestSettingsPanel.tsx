"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
  ModuleSettingsChoiceInputClassName,
  ModuleSettingsChoiceLabelClassName,
} from "@gr8books/frontend/products/books/constants/system-administration/module-settings/ModuleSettingsConstants";
import { ModuleSettingsQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsQueryKeys";
import { PurchaseRequestQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-request/PurchaseRequestQueryKeys";
import {
  fetchModuleSettings,
  savePurchaseRequestSettings,
  type ModuleSettingsData,
  type PurchaseRequestSettings,
} from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const field =
  "w-full min-w-0 rounded-md border border-darknavy/25 bg-white px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none";
const card = "min-w-0 rounded-lg border border-darknavy/15 bg-white p-3 sm:p-5";

type PurchaseRequestSettingsPanelProps = {
  branches: ModuleSettingsData["branches"];
};

export function PurchaseRequestSettingsPanel({ branches }: PurchaseRequestSettingsPanelProps) {
  const queryClient = useQueryClient();
  const [branchId, setBranchId] = useState<number | null>(null);
  const [saved, setSaved] = useState<PurchaseRequestSettings | null>(null);
  const [settings, setSettings] = useState<PurchaseRequestSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchModuleSettings(branchId)
      .then((result) => {
        if (!active) return;
        setSaved(result.purchaseRequest);
        setSettings(result.purchaseRequest);
        setError("");
      })
      .catch((cause) => {
        if (active) setError(getApiErrorMessage(cause, "Could not load Purchase Request settings."));
      });
    return () => {
      active = false;
    };
  }, [branchId]);

  async function save() {
    if (!settings) return;
    setSaving(true);
    try {
      const next = await savePurchaseRequestSettings(settings, branchId);
      setSaved(next);
      setSettings(next);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ModuleSettingsQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: PurchaseRequestQueryKeys.requestorContext(branchId) }),
      ]);
      toast.success("Purchase Request settings saved.");
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, "Could not save settings."));
    } finally {
      setSaving(false);
    }
  }

  if (error) return <div className={card}>{error}</div>;
  if (!settings || !saved) return <div className={card}>Loading Purchase Request settings...</div>;
  const dirty = settings.allowRequestorOverride !== saved.allowRequestorOverride;

  return (
    <>
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold">Purchase Request Settings</h2>
          <p className="text-sm text-darknavy/60">Configure who can be recorded as the Requestor.</p>
        </div>
        <label className="grid w-full min-w-0 gap-1 text-sm font-medium sm:w-auto sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-3">
          <span className="whitespace-nowrap">Branch Scope:</span>
          <select
            className={`${field} sm:w-48`}
            value={branchId ?? ""}
            onChange={(event) => setBranchId(event.target.value ? Number(event.target.value) : null)}
          >
            <option value="">Company default</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className={card}>
        <h3 className="mb-3 font-semibold">Requestor</h3>
        <label className={ModuleSettingsChoiceLabelClassName}>
          <input
            type="checkbox"
            className={ModuleSettingsChoiceInputClassName}
            checked={settings.allowRequestorOverride}
            onChange={(event) => setSettings({ ...settings, allowRequestorOverride: event.target.checked })}
          />
          <span className="min-w-0">Allow users to choose another employee as Requestor</span>
        </label>
        <p className="mt-2 text-xs text-darknavy/60">
          When off, a new Purchase Request always uses the signed-in user as Requestor. A saved Requestor is kept when the request is edited.
        </p>
      </div>
      <div className={`${card} flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end`}>
        <button
          type="button"
          disabled={!dirty || saving}
          onClick={() => void save()}
          className={`${moduleHeaderActionClassNames.primary} module-settings-save-button disabled:cursor-not-allowed disabled:opacity-55`}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </>
  );
}
