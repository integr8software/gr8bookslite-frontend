"use client";

import { X } from "lucide-react";
import { LeadSourceOptions, LeadStatusOptions } from "@gr8books/frontend/products/crm/constants/leads/LeadConstants";
import { useLeadForm } from "@gr8books/frontend/products/crm/hooks/leads/useLeadForm";
import type { Lead, LeadFormValues } from "@gr8books/frontend/products/crm/types/leads/LeadTypes";

type LeadFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  lead?: Lead | null;
};

export function LeadFormModal({ isOpen, onClose, lead }: LeadFormModalProps) {
  const { values, errors, updateField, handleSubmit, isSubmitting } = useLeadForm({
    lead,
    onSuccess: onClose,
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-darknavy/10 bg-white p-6 shadow-2xl sm:p-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-darknavy/10 pb-4">
          <div>
            <h2 className="text-xl font-semibold text-darknavy">
              {lead ? `Edit Lead: ${lead.leadNo}` : "Create New Lead"}
            </h2>
            <p className="mt-1 text-xs text-darknavy/60">
              {lead
                ? "Update prospect details, qualification status, and assignment."
                : "Register a prospective client or organization into the CRM."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-darknavy/50 transition hover:bg-darknavy/5 hover:text-darknavy"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Company Name */}
            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Company Name <span className="text-coralpink">*</span>
              </label>
              <input
                type="text"
                value={values.companyName}
                onChange={(e) => updateField("companyName", e.target.value)}
                placeholder="e.g. Acme Corporation"
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20 ${
                  errors.companyName ? "border-coralpink" : "border-darknavy/20"
                }`}
              />
              {errors.companyName ? (
                <p className="mt-1 text-xs text-coralpink">{errors.companyName}</p>
              ) : null}
            </div>

            {/* Contact Person */}
            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Contact Person <span className="text-coralpink">*</span>
              </label>
              <input
                type="text"
                value={values.contactPerson}
                onChange={(e) => updateField("contactPerson", e.target.value)}
                placeholder="e.g. Juan Dela Cruz"
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20 ${
                  errors.contactPerson ? "border-coralpink" : "border-darknavy/20"
                }`}
              />
              {errors.contactPerson ? (
                <p className="mt-1 text-xs text-coralpink">{errors.contactPerson}</p>
              ) : null}
            </div>

            {/* Position */}
            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Designation / Position
              </label>
              <input
                type="text"
                value={values.position ?? ""}
                onChange={(e) => updateField("position", e.target.value)}
                placeholder="e.g. Sales Director"
                className="mt-1.5 w-full rounded-lg border border-darknavy/20 px-3.5 py-2 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Email Address
              </label>
              <input
                type="email"
                value={values.email ?? ""}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="e.g. contact@company.com"
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20 ${
                  errors.email ? "border-coralpink" : "border-darknavy/20"
                }`}
              />
              {errors.email ? (
                <p className="mt-1 text-xs text-coralpink">{errors.email}</p>
              ) : null}
            </div>

            {/* Contact No */}
            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Contact Number
              </label>
              <input
                type="text"
                value={values.contactNo ?? ""}
                onChange={(e) => updateField("contactNo", e.target.value)}
                placeholder="e.g. +63 917 123 4567"
                className="mt-1.5 w-full rounded-lg border border-darknavy/20 px-3.5 py-2 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
              />
            </div>

            {/* Estimated Value */}
            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Estimated Deal Value (PHP)
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                value={values.estimatedValue ?? 0}
                onChange={(e) => updateField("estimatedValue", Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-darknavy/20 px-3.5 py-2 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Status
              </label>
              <select
                value={values.status}
                onChange={(e) => updateField("status", e.target.value as LeadFormValues["status"])}
                className="mt-1.5 w-full rounded-lg border border-darknavy/20 bg-white px-3.5 py-2 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
              >
                {LeadStatusOptions.filter((opt) => opt.value !== "ALL").map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Source */}
            <div>
              <label className="block text-xs font-semibold text-darknavy">
                Lead Source
              </label>
              <select
                value={values.source}
                onChange={(e) => updateField("source", e.target.value as LeadFormValues["source"])}
                className="mt-1.5 w-full rounded-lg border border-darknavy/20 bg-white px-3.5 py-2 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
              >
                {LeadSourceOptions.filter((opt) => opt.value !== "ALL").map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Assigned Salesperson */}
          <div>
            <label className="block text-xs font-semibold text-darknavy">
              Assigned Representative
            </label>
            <input
              type="text"
              value={values.assignedToName ?? ""}
              onChange={(e) => updateField("assignedToName", e.target.value)}
              placeholder="e.g. Maria Santos"
              className="mt-1.5 w-full rounded-lg border border-darknavy/20 px-3.5 py-2 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
            />
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs font-semibold text-darknavy">
              Address
            </label>
            <input
              type="text"
              value={values.address ?? ""}
              onChange={(e) => updateField("address", e.target.value)}
              placeholder="e.g. Unit 1204, Tower 1, BGC, Taguig"
              className="mt-1.5 w-full rounded-lg border border-darknavy/20 px-3.5 py-2 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-darknavy">
              Notes & Inquiries
            </label>
            <textarea
              rows={3}
              value={values.notes ?? ""}
              onChange={(e) => updateField("notes", e.target.value)}
              placeholder="Notes on client requirements, initial conversation, budget, timeline..."
              className="mt-1.5 w-full rounded-lg border border-darknavy/20 px-3.5 py-2 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-darknavy/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-darknavy/15 px-4 py-2 text-sm font-semibold text-darknavy transition hover:bg-darknavy/5 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-lg bg-skyblue px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-600 disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : lead ? "Save Changes" : "Create Lead"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
