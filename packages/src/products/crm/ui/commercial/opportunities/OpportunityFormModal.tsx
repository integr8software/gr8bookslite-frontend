"use client";

import { X } from "lucide-react";
import { useOpportunityForm } from "@gr8books/frontend/products/crm/hooks/opportunities/useOpportunityForm";
import {
  OpportunityStageLabels,
  OpportunityTypeLabels,
} from "@gr8books/frontend/products/crm/constants/opportunities/OpportunityConstants";
import type {
  Opportunity,
  OpportunityStage,
  OpportunityType,
} from "@gr8books/frontend/products/crm/types/opportunities/OpportunityTypes";

export function OpportunityFormModal({
  isOpen,
  onClose,
  opportunity,
}: {
  isOpen: boolean;
  onClose: () => void;
  opportunity?: Opportunity | null;
}) {
  const {
    values,
    errors,
    stages,
    selectStage,
    updateField,
    handleSubmit,
    isSubmitting,
    isEditing,
  } = useOpportunityForm({
    opportunity,
    onSuccess: onClose,
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-darknavy/50 p-4">
      <div className="relative w-full max-w-2xl rounded-xl bg-white shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-darknavy/10 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-darknavy">
              {isEditing ? `Edit Deal: ${opportunity?.opportunityNo}` : "Create New Opportunity"}
            </h2>
            <p className="text-xs text-darknavy/60">
              {isEditing
                ? "Update deal attributes, revenue forecast, and current stage."
                : "Add a qualified prospect deal to the CRM pipeline."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-darknavy/50 hover:bg-darknavy/5 hover:text-darknavy"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="max-h-[75vh] overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-darknavy">
                Deal / Opportunity Title <span className="text-coral">*</span>
              </label>
              <input
                type="text"
                value={values.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="e.g. ERP Implementation & User Training"
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
              {errors.title && <p className="mt-1 text-xs text-coral">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Client / Account Name <span className="text-coral">*</span>
              </label>
              <input
                type="text"
                value={values.accountName}
                onChange={(e) => updateField("accountName", e.target.value)}
                placeholder="Company or client name"
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
              {errors.accountName && (
                <p className="mt-1 text-xs text-coral">{errors.accountName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">Deal Type</label>
              <select
                value={values.type}
                onChange={(e) => updateField("type", e.target.value as OpportunityType)}
                className="mt-1 w-full rounded-lg border border-darknavy/20 bg-white px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              >
                {Object.keys(OpportunityTypeLabels).map((val) => (
                  <option key={val} value={val}>
                    {OpportunityTypeLabels[val as OpportunityType]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Deal Amount (PHP) <span className="text-coral">*</span>
              </label>
              <input
                type="number"
                step="any"
                value={values.amount}
                onChange={(e) => updateField("amount", parseFloat(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
              {errors.amount && <p className="mt-1 text-xs text-coral">{errors.amount}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Win Probability (%) <span className="text-coral">*</span>
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={values.probability}
                onChange={(e) => updateField("probability", parseInt(e.target.value, 10) || 0)}
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
              {errors.probability && (
                <p className="mt-1 text-xs text-coral">{errors.probability}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">Pipeline Stage</label>
              <select
                value={
                  values.stageId ||
                  stages.find(
                    (s) =>
                      (values.customStageName &&
                        s.name.toLowerCase() === values.customStageName.toLowerCase()) ||
                      s.code === values.stage,
                  )?.id ||
                  stages[0]?.id ||
                  ""
                }
                onChange={(e) => selectStage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-darknavy/20 bg-white px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none cursor-pointer"
              >
                {stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.defaultProbability}%)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">Product / Software</label>
              <input
                type="text"
                value={values.productName ?? ""}
                onChange={(e) => updateField("productName", e.target.value)}
                placeholder="e.g. ERP Implementation, CRM, POS"
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Expected Close Date
              </label>
              <input
                type="date"
                value={values.expectedCloseDate}
                onChange={(e) => updateField("expectedCloseDate", e.target.value)}
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Contact Person Name
              </label>
              <input
                type="text"
                value={values.contactPerson}
                onChange={(e) => updateField("contactPerson", e.target.value)}
                placeholder="Key decision maker"
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">Contact Email</label>
              <input
                type="email"
                value={values.contactEmail}
                onChange={(e) => updateField("contactEmail", e.target.value)}
                placeholder="decision.maker@client.com"
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
              {errors.contactEmail && (
                <p className="mt-1 text-xs text-coral">{errors.contactEmail}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">Contact Phone</label>
              <input
                type="text"
                value={values.contactPhone}
                onChange={(e) => updateField("contactPhone", e.target.value)}
                placeholder="+63 9XX XXX XXXX"
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Assigned Sales Rep
              </label>
              <input
                type="text"
                value={values.assignedToName}
                onChange={(e) => updateField("assignedToName", e.target.value)}
                placeholder="Sales team member"
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
            </div>

            {isEditing && (
              <>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-darknavy">
                    Win / Loss Reason
                  </label>
                  <input
                    type="text"
                    value={values.winLossReason}
                    onChange={(e) => updateField("winLossReason", e.target.value)}
                    placeholder="Reason deal was won or lost"
                    className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
                  />
                </div>
              </>
            )}

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-darknavy">
                Description & Deal Scope
              </label>
              <textarea
                rows={2}
                value={values.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Project background, requirements, timeline..."
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-darknavy">Internal Notes</label>
              <textarea
                rows={2}
                value={values.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                placeholder="Meeting takeaways, next steps, pricing concessions..."
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-darknavy/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-darknavy/20 px-4 py-2 text-sm font-semibold text-darknavy hover:bg-darknavy/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-darknavy px-5 py-2 text-sm font-semibold text-white hover:bg-darknavy/90 disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : isEditing ? "Save Changes" : "Create Deal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
