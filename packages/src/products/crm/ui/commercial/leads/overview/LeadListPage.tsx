"use client";

import { useState } from "react";
import { Plus, Search, Sparkles, Upload } from "lucide-react";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import {
  LeadSourceLabels,
  LeadSourceOptions,
  LeadStatusLabels,
  LeadStatusOptions,
  LeadStatusStyles,
} from "@gr8books/frontend/products/crm/constants/leads/LeadConstants";
import { useLeadListPage } from "@gr8books/frontend/products/crm/hooks/leads/useLeadListPage";
import { LeadFormModal } from "@gr8books/frontend/products/crm/ui/commercial/leads/LeadFormModal";
import { ConvertLeadModal } from "@gr8books/frontend/products/crm/ui/commercial/leads/ConvertLeadModal";
import { LeadImportDialog } from "@gr8books/frontend/products/crm/ui/commercial/leads/LeadImportDialog";
import type { Lead, LeadSource, LeadStatus } from "@gr8books/frontend/products/crm/types/leads/LeadTypes";

export default function LeadListPage() {
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const {
    leads,
    isLoading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    sourceFilter,
    setSourceFilter,
    page,
    setPage,
    totalPages,
    statisticCards,
    selectedLeadIds,
    toggleLead,
    toggleAll,
    editingLead,
    convertingLead,
    isFormModalOpen,
    isConvertModalOpen,
    openCreateModal,
    openEditModal,
    closeFormModal,
    openConvertModal,
    closeConvertModal,
  } = useLeadListPage();

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <ModuleHeader
        title="Lead Management"
        description="Capture, qualify, and manage prospective accounts and clients before converting them to deals."
        actions={
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-darknavy/20 bg-white px-3.5 py-2 text-sm font-semibold text-darknavy shadow-xs transition hover:bg-offwhite"
            >
              <Upload className="h-4 w-4 text-darknavy/70" />
              <span>Import Excel</span>
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-lg bg-skyblue px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-600"
            >
              <Plus className="h-4 w-4" />
              <span>New Lead</span>
            </button>
          </div>
        }
      />

      {/* Statistic Cards */}
      <ModuleStatisticCards items={statisticCards} isLoading={isLoading} />

      {/* Main Card: Filters & Table */}
      <div className="overflow-hidden rounded-2xl border border-darknavy/10 bg-white shadow-xs">
        {/* Toolbar */}
        <div className="border-b border-darknavy/10 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative w-full lg:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-darknavy/40" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company, contact person, or lead #..."
                className="w-full rounded-lg border border-darknavy/15 bg-white py-2 pl-10 pr-4 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
              />
            </div>

            {/* Dropdown Filters */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as LeadStatus | "ALL")}
                className="rounded-lg border border-darknavy/15 bg-white px-3 py-2 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
              >
                {LeadStatusOptions.map((opt: { value: LeadStatus | "ALL"; label: string }) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {/* Source Filter */}
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value as LeadSource | "ALL")}
                className="rounded-lg border border-darknavy/15 bg-white px-3 py-2 text-sm text-darknavy outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
              >
                {LeadSourceOptions.map((opt: { value: LeadSource | "ALL"; label: string }) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Bulk Action Bar */}
          {selectedLeadIds.length > 0 && (
            <div className="mt-4 flex items-center gap-3 rounded-lg bg-sky-50 px-4 py-2.5">
              <span className="text-xs font-semibold text-sky-800">
                {selectedLeadIds.length} lead{selectedLeadIds.length > 1 ? "s" : ""} selected
              </span>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-220 text-left text-sm">
            <thead className="border-b border-darknavy/10 bg-offwhite/50 text-xs font-semibold uppercase tracking-wider text-darknavy/60">
              <tr>
                <th className="w-12 px-4 py-3.5">
                  <input
                    type="checkbox"
                    checked={leads.length > 0 && selectedLeadIds.length === leads.length}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue"
                  />
                </th>
                <th className="px-4 py-3.5">Lead / Company</th>
                <th className="px-4 py-3.5">Contact Person</th>
                <th className="px-4 py-3.5">Source</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Est. Value</th>
                <th className="px-4 py-3.5">Assigned To</th>
                <th className="w-24 px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-darknavy/5">
              {leads.length > 0 ? (
                leads.map((lead: Lead) => (
                  <tr key={lead.id} className="transition hover:bg-offwhite/30">
                    <td className="px-4 py-3.5">
                      <input
                        type="checkbox"
                        checked={selectedLeadIds.includes(lead.id)}
                        onChange={() => toggleLead(lead.id)}
                        className="h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-darknavy">{lead.companyName}</div>
                      <div className="text-xs text-darknavy/50">{lead.leadNo}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-darknavy">{lead.contactPerson}</div>
                      {lead.position ? (
                        <div className="text-xs text-darknavy/50">{lead.position}</div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-darknavy/70">
                      {LeadSourceLabels[lead.source] ?? lead.source}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          LeadStatusStyles[lead.status] ?? "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {LeadStatusLabels[lead.status] ?? lead.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-darknavy">
                      {lead.estimatedValue ? formatCurrency(lead.estimatedValue) : "—"}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-darknavy/70">
                      {lead.assignedToName || "Unassigned"}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        {lead.status !== "CONVERTED" && (
                          <button
                            type="button"
                            onClick={() => openConvertModal(lead)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 transition hover:text-emerald-700"
                            title="Convert to Deal / Opportunity"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Convert</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditModal(lead)}
                          className="text-xs font-semibold text-skyblue transition hover:text-sky-700"
                        >
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-darknavy/60">
                    {isLoading ? "Loading leads..." : "No leads found matching your criteria."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-darknavy/10 px-4 py-3 sm:px-6">
          <div className="text-xs text-darknavy/60">
            Page <span className="font-semibold text-darknavy">{page}</span> of{" "}
            <span className="font-semibold text-darknavy">{totalPages}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((prev: number) => Math.max(1, prev - 1))}
              className="rounded-md border border-darknavy/15 px-3 py-1.5 text-xs font-medium text-darknavy transition hover:bg-darknavy/5 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((prev: number) => Math.min(totalPages, prev + 1))}
              className="rounded-md border border-darknavy/15 px-3 py-1.5 text-xs font-medium text-darknavy transition hover:bg-darknavy/5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Lead Form Modal */}
      <LeadFormModal
        isOpen={isFormModalOpen}
        onClose={closeFormModal}
        lead={editingLead}
      />

      {/* Convert Lead to Opportunity Modal */}
      <ConvertLeadModal
        isOpen={isConvertModalOpen}
        onClose={closeConvertModal}
        lead={convertingLead}
      />

      {/* Bulk Excel Lead Uploader Dialog */}
      <LeadImportDialog
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
    </div>
  );
}
