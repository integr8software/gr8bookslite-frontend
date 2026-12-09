"use client";

import { useState } from "react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import type { ModuleSettingsBranchResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { CashAdvanceTypeListPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-type/CashAdvanceTypeListPage";
import { ModuleSettingsBranchScopeSelect } from "@gr8books/frontend/products/books/ui/system-administration/module-settings/ModuleSettingsBranchScopeSelect";
import { useCashAdvanceSettings } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceSettings";
import { useCashAdvanceMaintenanceAccess } from "@gr8books/frontend/products/books/hooks/financial-maintenance/useCashAdvanceMaintenanceAccess";
import { useCashAdvanceSettingsAccess } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceSettingsAccess";
import {
  CashAdvanceSettingsCardClassName,
  CashAdvanceSettingsTabs,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceSettingsConstants";
import type { CashAdvanceSettingsTab } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettingsTypes";
import { CashAdvanceSettingsLimitsTab } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/settings/CashAdvanceSettingsLimitsTab";
import { CashAdvanceSettingsControlsTab } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/settings/CashAdvanceSettingsControlsTab";
import { CashAdvanceSettingsLiquidationTab } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/settings/CashAdvanceSettingsLiquidationTab";
import { CashAdvanceSettingsSettlementTab } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/settings/CashAdvanceSettingsSettlementTab";
import { CashAdvanceSettingsApprovalTab } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/settings/CashAdvanceSettingsApprovalTab";

/**
 * The single Cash Advance Settings implementation. Rendered by the central Module Settings
 * page (through its registry) and by the Cash Advance settings route.
 */
export function CashAdvanceSettingsPanel({
  branches,
  initialBranchUnitId = null,
  initialTab = null,
  showTitle = true,
}: {
  branches: ModuleSettingsBranchResponseDto[];
  initialBranchUnitId?: number | null;
  /** Tab to open first, e.g. from an AI Assistant link (`?tab=Limits`); unknown or hidden tabs are ignored. */
  initialTab?: string | null;
  /** False when the host page already shows the Cash Advance Settings header. */
  showTitle?: boolean;
}) {
  const access = useCashAdvanceSettingsAccess();
  const [branchUnitId, setBranchUnitId] = useState<number | null>(
    initialBranchUnitId && branches.some((branch) => branch.id === initialBranchUnitId) ? initialBranchUnitId : null,
  );
  const typeAccess = useCashAdvanceMaintenanceAccess();
  const [selectedTab, setTab] = useState<CashAdvanceSettingsTab | null>(CashAdvanceSettingsTabs.find((item) => item === initialTab) ?? null);
  const form = useCashAdvanceSettings(branchUnitId, access.canManage);
  const tabs = typeAccess.canView ? CashAdvanceSettingsTabs : CashAdvanceSettingsTabs.filter((item) => item !== "Cash Advance Type");
  // Cash Advance Type opens first when the user may view it; otherwise Limits.
  const tab = selectedTab && tabs.includes(selectedTab) ? selectedTab : (tabs[0] ?? "Limits");

  if (access.isLoading || typeAccess.isLoading) return <div className="p-6">Loading Cash Advance settings...</div>;
  if (!access.canManage) return <div className="p-6">You do not have permission to manage Cash Advance Settings.</div>;

  return (
    <>
      <div
        className={`flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center ${showTitle ? "sm:justify-between" : "sm:justify-end"}`}
      >
        {showTitle && (
          <div className="min-w-0">
            <h2 className="text-xl font-semibold">Cash Advance Settings</h2>
            <p className="text-sm text-darknavy/60">Configure types, limits, controls, and settlement policies.</p>
          </div>
        )}
        <ModuleSettingsBranchScopeSelect branches={branches} value={branchUnitId} onChange={setBranchUnitId} />
      </div>
      {branchUnitId !== null && form.layers && (
        <p className="rounded-md border border-darknavy/15 bg-offwhite px-3 py-2 text-xs text-darknavy/75" role="status">
          {form.overriddenSettings.length
            ? `This branch overrides: ${form.overriddenSettings.join(", ")}. Other settings follow the company default.`
            : "This branch follows every company default setting."}
        </p>
      )}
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
      {form.isLoading ? (
        <div className="p-6">Loading Cash Advance settings...</div>
      ) : form.error || !form.draft ? (
        <div className="p-6" role="alert">
          {form.error || "Could not load Cash Advance settings."}
        </div>
      ) : (
        <>
          <div role="tabpanel" className="grid min-w-0 gap-3">
            {tab === "Cash Advance Type" && (
              <div className={CashAdvanceSettingsCardClassName}>
                <CashAdvanceTypeListPage embedded />
              </div>
            )}
            {tab === "Limits" && <CashAdvanceSettingsLimitsTab settings={form.draft} update={form.update} />}
            {tab === "Controls" && <CashAdvanceSettingsControlsTab settings={form.draft} update={form.update} />}
            {tab === "Liquidation" && <CashAdvanceSettingsLiquidationTab settings={form.draft} update={form.update} />}
            {tab === "Settlement" && <CashAdvanceSettingsSettlementTab settings={form.draft} update={form.update} isBranchScope={branchUnitId !== null} />}
            {tab === "Approval & Notifications" && <CashAdvanceSettingsApprovalTab settings={form.draft} update={form.update} />}
          </div>
          {tab !== "Cash Advance Type" && (
            <div className={`${CashAdvanceSettingsCardClassName} flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between`}>
              <p className="min-w-0 flex-1 text-xs text-darknavy/60">
                Saved policy changes apply to new submissions. Submitted and posted Cash Advances keep their recorded limit evaluation.
              </p>
              <div className="grid w-full gap-2 sm:flex sm:w-auto sm:flex-wrap">
                <button
                  type="button"
                  className="rounded-md border border-darknavy/25 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-55"
                  disabled={form.isSaving || (branchUnitId !== null && !form.overriddenSettings.length)}
                  onClick={form.resetToDefaults}
                >
                  {branchUnitId === null ? "Reset to Defaults" : "Use Company Settings"}
                </button>
                <button
                  type="button"
                  disabled={!form.dirty || form.isSaving}
                  onClick={form.save}
                  className={`${moduleHeaderActionClassNames.primary} module-settings-save-button disabled:cursor-not-allowed disabled:opacity-55`}
                >
                  {form.isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
