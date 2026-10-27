"use client";

import Link from "next/link";
import { ArrowLeft, Building2, Check, Info, Layers3, Save, ShieldCheck, Sparkles, UserCog } from "lucide-react";
import { MasterDefaultRolesHref } from "@gr8books/frontend/platform/constants/master/default-roles/MasterDefaultRoleConstants";
import { useMasterDefaultRoleFormPage } from "@gr8books/frontend/platform/hooks/master/default-roles/useMasterDefaultRoleFormPage";
import type {
  MasterDefaultRoleApplicability,
  MasterDefaultRoleFormPageProps,
  MasterDefaultRoleStatus,
} from "@gr8books/frontend/platform/types/master/default-roles/MasterDefaultRoleTypes";
import { MasterDefaultRoleCompanySelector } from "@gr8books/frontend/platform/ui/master/default-roles/MasterDefaultRoleCompanySelector";
import { MasterDefaultRolePermissionsSelector } from "@gr8books/frontend/platform/ui/master/default-roles/MasterDefaultRolePermissionsSelector";
import { AppRadioGroup } from "@gr8books/frontend/shared/ui/form-controls/AppRadioGroup";
import { AppSkeleton } from "@gr8books/frontend/shared/ui/feedback/AppSkeleton";
import {
  ModuleFormField,
  ModuleInputDefaultClassName,
  ModuleSelectDefaultClassName,
} from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

const APPLICABILITY_ALL = "ALL" as const;
const APPLICABILITY_NEW_ONLY = "NEW_ONLY" as const;
const APPLICABILITY_SELECTED = "SELECTED" as const;

const ApplicabilityRadioOptions = [
  {
    value: APPLICABILITY_ALL,
    label: "All Companies",
    description: "Apply this default role to all companies, whether existing or newly created.",
  },
  {
    value: APPLICABILITY_NEW_ONLY,
    label: "New Companies Only",
    description: "Use this default role for companies created after the role becomes available.",
  },
  {
    value: APPLICABILITY_SELECTED,
    label: "Selected Companies",
    description: "Apply this default role only to specific selected companies.",
  },
];

export function MasterDefaultRoleFormPage({ mode, recordId }: MasterDefaultRoleFormPageProps) {
  const isReadonly = mode === "view";
  const {
    availableSystems,
    errors,
    existingRecord,
    formValues,
    handleSave,
    isLoading,
    isSaving,
    selectedSystemOptions,
    setApplicability,
    setDescription,
    setModules,
    setName,
    setSelectedCompanyIds,
    setStatus,
    setSyncToCompanies,
    toggleSystemCode,
  } = useMasterDefaultRoleFormPage({ mode, recordId });

  if (isLoading) {
    return (
      <section className="grid gap-5">
        <AppSkeleton className="h-28 w-full rounded-lg" />
        <div className="grid gap-5">
          <AppSkeleton className="h-64 w-full rounded-lg" />
          <AppSkeleton className="h-96 w-full rounded-lg" />
        </div>
      </section>
    );
  }

  if (mode !== "add" && !existingRecord && !isLoading) {
    return (
      <ModuleNotFound
        title="Default role not found"
        description="The requested default role record is not available."
        actionHref={MasterDefaultRolesHref}
        actionLabel="Back to Default Roles"
      />
    );
  }

  const pageTitle =
    mode === "add"
      ? "Create Default Role"
      : isReadonly
        ? `View ${formValues.name || "Default Role"}`
        : `Edit ${formValues.name || "Default Role"}`;

  return (
    <section className="grid gap-5">
      <ModuleHeader
        variant="card"
        titleAs="h1"
        eyebrow="Master"
        title={pageTitle}
        description="Define reusable company role permissions, select system modules across single or multiple systems, and configure company applicability."
        actions={
          <>
            <Link href={MasterDefaultRolesHref} className={moduleHeaderActionClassNames.secondary}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>

            {!isReadonly ? (
              <button type="button" onClick={handleSave} disabled={isSaving} className={moduleHeaderActionClassNames.primary}>
                <Save className="h-4 w-4" aria-hidden="true" />
                {isSaving ? "Saving..." : "Save Default Role"}
              </button>
            ) : (
              <Link href={`/master/default-roles/edit/${recordId}`} className={moduleHeaderActionClassNames.primary}>
                Edit Role
              </Link>
            )}
          </>
        }
      />

      <div className="grid gap-6">
        {/* SECTION 1: ROLE INFORMATION */}
        <section className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5 border-b border-darknavy/10 pb-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-darknavy/6 text-darknavy">
              <UserCog className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-darknavy">Role Information</h2>
              <p className="text-xs text-darknavy/55">Provide general identification and activation status for this role template.</p>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 md:col-span-1">
              <ModuleFormField label="Role Name" required error={errors.name} htmlFor="template-name-input">
                <input
                  id="template-name-input"
                  type="text"
                  disabled={isReadonly}
                  value={formValues.name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Accountant, Purchasing Officer, Branch Manager"
                  className={ModuleInputDefaultClassName}
                />
              </ModuleFormField>
            </div>

            <div className="sm:col-span-2 md:col-span-1">
              <ModuleFormField label="Status" required htmlFor="template-status-select">
                <select
                  id="template-status-select"
                  disabled={isReadonly}
                  value={formValues.status}
                  onChange={(e) => setStatus(e.target.value as MasterDefaultRoleStatus)}
                  className={ModuleSelectDefaultClassName}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </ModuleFormField>
            </div>

            <div className="sm:col-span-2">
              <ModuleFormField
                label="Description"
                htmlFor="template-description-input"
                helper="Describe the intended company duties or users for this default role."
              >
                <textarea
                  id="template-description-input"
                  disabled={isReadonly}
                  rows={2}
                  value={formValues.description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Default role for operational staff with multi-system access."
                  className="w-full rounded-lg border border-darknavy/10 bg-white p-3 text-sm text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/60 focus:ring-4 focus:ring-skyblue/10 disabled:bg-darknavy/[0.03]"
                />
              </ModuleFormField>
            </div>
          </div>
        </section>

        {/* SECTION 2: SYSTEM & MODULE ACCESS */}
        <section className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5 border-b border-darknavy/10 pb-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-darknavy/6 text-darknavy">
              <Layers3 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-darknavy">System & Module Access</h2>
              <p className="text-xs text-darknavy/55">Select one or more systems, then assign modules and individual permission actions.</p>
            </div>
          </div>

          <div className="mt-4 grid gap-4">
            {/* Multi-System Selector Pills/Checkboxes */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm font-semibold text-darknavy">
                  Select Systems <span className="text-coralpink">*</span>
                </label>
                <span className="text-xs text-darknavy/50">
                  {selectedSystemOptions.length} of {availableSystems.length} systems selected
                </span>
              </div>
              <p className="mt-0.5 text-xs text-darknavy/52">
                You can choose one or multiple systems to create unified cross-system roles.
              </p>

              <div className="mt-3 flex flex-wrap gap-2.5">
                {availableSystems.map((sys) => {
                  const isSelected = formValues.systemCodes.includes(sys.code);

                  return (
                    <button
                      key={sys.code}
                      type="button"
                      disabled={isReadonly}
                      onClick={() => toggleSystemCode(sys.code)}
                      className={joinClasses(
                        "flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition",
                        isSelected
                          ? "border-skyblue bg-skyblue/10 text-darknavy ring-2 ring-skyblue/20 shadow-xs"
                          : "border-darknavy/12 bg-white text-darknavy/70 hover:border-skyblue/50 hover:bg-darknavy/[0.02]",
                        isReadonly && "cursor-default opacity-80",
                      )}
                    >
                      <span
                        className={joinClasses(
                          "flex h-4 w-4 items-center justify-center rounded border transition",
                          isSelected ? "border-skyblue bg-skyblue text-white" : "border-darknavy/25 bg-white",
                        )}
                      >
                        {isSelected ? <Check className="h-3 w-3 stroke-[3]" /> : null}
                      </span>
                      <span>{sys.name}</span>
                      <span className="text-xs font-normal text-darknavy/50">({sys.modules.length} modules)</span>
                    </button>
                  );
                })}
              </div>

              {errors.systemCodes ? (
                <p className="mt-1.5 text-xs font-semibold text-coralpink" role="alert">
                  {errors.systemCodes}
                </p>
              ) : null}
            </div>

            <div className="mt-2">
              <MasterDefaultRolePermissionsSelector
                disabled={isReadonly}
                error={errors.modules}
                modules={formValues.modules}
                onChange={setModules}
                selectedSystems={selectedSystemOptions}
              />
            </div>
          </div>
        </section>

        {/* SECTION 3: COMPANY APPLICABILITY */}
        <section className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5 border-b border-darknavy/10 pb-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-darknavy/6 text-darknavy">
              <Building2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-darknavy">Company Applicability</h2>
              <p className="text-xs text-darknavy/55">Determine which companies will receive or use this default role.</p>
            </div>
          </div>

          <div className="mt-4 grid gap-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-darknavy">
                Apply Role To <span className="text-coralpink">*</span>
              </label>
              <AppRadioGroup<MasterDefaultRoleApplicability>
                name="template-applicability-group"
                value={formValues.applicability}
                readOnly={isReadonly}
                onChange={setApplicability}
                options={ApplicabilityRadioOptions}
                className="grid gap-3 md:grid-cols-3"
              />
              {errors.applicability ? <p className="mt-1 text-xs font-semibold text-coralpink">{errors.applicability}</p> : null}
            </div>

            {/* Contextual Applicability Guidance & Company Selector */}
            {formValues.applicability === APPLICABILITY_ALL ? (
              <div className="flex items-start gap-3 rounded-lg border border-skyblue/25 bg-skyblue/10 p-3.5 text-xs text-darknavy">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-skyblue" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-darknavy">Intended for All Companies</p>
                  <p className="mt-0.5 text-darknavy/70">
                    This default role applies to all current companies and any future companies provisioned on the platform that are
                    subscribed to the selected systems ({selectedSystemOptions.map((s) => s.name).join(", ")}).
                  </p>
                </div>
              </div>
            ) : null}

            {formValues.applicability === APPLICABILITY_NEW_ONLY ? (
              <div className="flex items-start gap-3 rounded-lg border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs text-amber-900">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-amber-950">Intended for Newly Created Companies</p>
                  <p className="mt-0.5 text-amber-900/80">
                    This default role will only be provisioned to companies created after this default role becomes active. Existing
                    companies will remain unaffected.
                  </p>
                </div>
              </div>
            ) : null}

            {formValues.applicability === APPLICABILITY_SELECTED ? (
              <div className="mt-1">
                <MasterDefaultRoleCompanySelector
                  disabled={isReadonly}
                  error={errors.selectedCompanyIds}
                  selectedCompanyIds={formValues.selectedCompanyIds}
                  onChange={setSelectedCompanyIds}
                />
              </div>
            ) : null}

            {/* Synchronization Option */}
            {!isReadonly ? (
              <div className="mt-2 rounded-lg border border-darknavy/10 bg-darknavy/[0.02] p-3.5">
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={Boolean(formValues.syncToCompanies)}
                    onChange={(e) => setSyncToCompanies(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/25"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-darknavy">
                      {mode === "edit"
                        ? "Synchronize updates to existing companies now"
                        : "Immediately synchronize role to existing qualifying companies"}
                    </span>
                    <span className="block text-xs text-darknavy/60">
                      {formValues.applicability === APPLICABILITY_SELECTED
                        ? "When checked, role permissions will be immediately pushed to all selected companies."
                        : formValues.applicability === APPLICABILITY_ALL
                          ? "When checked, role permissions will be immediately pushed to all existing companies subscribed to these systems."
                          : "When checked, forces immediate synchronization to all existing companies even though applicability is marked for new companies."}
                    </span>
                  </div>
                </label>
              </div>
            ) : null}
          </div>
        </section>

        {/* FORM SUMMARY */}
        <section className="rounded-lg border border-darknavy/10 bg-darknavy/[0.02] p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-darknavy/60" aria-hidden="true" />
              <span className="font-semibold text-darknavy">Role Summary:</span>
              <span className="font-bold text-darknavy">{formValues.name.trim() || "Untitled Role"}</span>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-darknavy/70">
              <div>
                <span className="font-medium text-darknavy/50">Systems: </span>
                <span className="font-semibold text-darknavy">
                  {selectedSystemOptions.length > 0 ? selectedSystemOptions.map((s) => s.name).join(", ") : "—"}
                </span>
              </div>

              <div>
                <span className="font-medium text-darknavy/50">Modules: </span>
                <span className="font-semibold text-darknavy">{formValues.modules.length} selected</span>
              </div>

              <div>
                <span className="font-medium text-darknavy/50">Applies To: </span>
                <span className="font-semibold text-darknavy">
                  {formValues.applicability === APPLICABILITY_ALL
                    ? "All Companies"
                    : formValues.applicability === APPLICABILITY_NEW_ONLY
                      ? "New Companies Only"
                      : `${formValues.selectedCompanyIds.length} Companies Selected`}
                </span>
              </div>

              <div>
                <span className="font-medium text-darknavy/50">Sync: </span>
                <span className="font-semibold text-darknavy">{formValues.syncToCompanies ? "Immediate" : "On Provision"}</span>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM FORM ACTIONS */}
        <div className="flex items-center justify-end gap-3 border-t border-darknavy/10 pt-4">
          <Link href={MasterDefaultRolesHref} className={moduleHeaderActionClassNames.secondary}>
            Cancel
          </Link>

          {!isReadonly ? (
            <button type="button" onClick={handleSave} disabled={isSaving} className={moduleHeaderActionClassNames.primary}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {isSaving ? "Saving..." : "Save Default Role"}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
