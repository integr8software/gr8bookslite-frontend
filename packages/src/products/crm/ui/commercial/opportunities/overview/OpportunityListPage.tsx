"use client";

import { useState } from "react";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  DollarSign,
  Edit2,
  Filter,
  Plus,
  Search,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useOpportunityListPage } from "@gr8books/frontend/products/crm/hooks/opportunities/useOpportunityListPage";
import { OpportunityFormModal } from "@gr8books/frontend/products/crm/ui/commercial/opportunities/OpportunityFormModal";
import {
  OpportunityStageColors,
  OpportunityStageLabels,
  OpportunityTypeLabels,
} from "@gr8books/frontend/products/crm/constants/opportunities/OpportunityConstants";
import {
  StageColorStyles,
  resolveOpportunityStage,
} from "@gr8books/frontend/products/crm/constants/pipeline/PipelineConstants";
import type {
  Opportunity,
  OpportunityStage,
  OpportunityType,
} from "@gr8books/frontend/products/crm/types/opportunities/OpportunityTypes";

export function OpportunityListPage() {
  const {
    search,
    setSearch,
    selectedStage,
    setSelectedStage,
    selectedType,
    setSelectedType,
    stages,
    items,
    summary,
    totalPages,
    page,
    setPage,
    totalCount,
    isLoading,
    isModalOpen,
    editingOpportunity,
    handleOpenCreateModal,
    handleOpenEditModal,
    handleCloseModal,
    deleteOpportunity,
  } = useOpportunityListPage();

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const formatDate = (isoString?: string | null) => {
    if (!isoString) return "—";
    return new Date(isoString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-[94rem] flex-col gap-5 p-4 sm:p-6">
      {/* Top Banner / Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-darknavy">Deals & Opportunities</h1>
          <p className="text-sm text-darknavy/60">
            Track qualified sales pipeline, deal stages, close dates, and revenue forecasts.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="flex items-center gap-2 rounded-lg bg-darknavy px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-darknavy/90"
          >
            <Plus className="size-4" />
            New Opportunity
          </button>
        </div>
      </div>

      {/* Pipeline Metrics Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-darknavy/10 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-darknavy/60">Total Pipeline</span>
            <DollarSign className="size-4 text-sky-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-darknavy">
            {formatCurrency(summary.pipelineTotalAmount)}
          </p>
          <p className="mt-0.5 text-xs text-darknavy/50">Active deals excluding closed lost</p>
        </div>

        <div className="rounded-xl border border-darknavy/10 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-darknavy/60">Weighted Forecast</span>
            <TrendingUp className="size-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-emerald-700">
            {formatCurrency(summary.weightedForecastAmount)}
          </p>
          <p className="mt-0.5 text-xs text-darknavy/50">Factored by stage probabilities</p>
        </div>

        <div className="rounded-xl border border-darknavy/10 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-darknavy/60">Won Deals</span>
            <CheckCircle2 className="size-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-darknavy">{summary.closedWon}</p>
          <p className="mt-0.5 text-xs text-darknavy/50">Successfully closed</p>
        </div>

        <div className="rounded-xl border border-darknavy/10 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-darknavy/60">Active Pipeline</span>
            <Briefcase className="size-4 text-purple-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-darknavy">
            {summary.discovery + summary.qualification + summary.proposal + summary.negotiation}
          </p>
          <p className="mt-0.5 text-xs text-darknavy/50">Deals in progress</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-darknavy/10 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-darknavy/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by deal title, account name, contact, or deal number..."
            className="w-full rounded-lg border border-darknavy/15 py-2 pl-9 pr-3 text-sm text-darknavy placeholder:text-darknavy/40 focus:border-darknavy focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-darknavy/60">
            <Filter className="size-3.5" />
            Stage:
          </div>
          <select
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            className="rounded-lg border border-darknavy/15 bg-white px-2.5 py-1.5 text-xs font-medium text-darknavy focus:border-darknavy focus:outline-none"
          >
            <option value="ALL">All Stages</option>
            {stages.length > 0
              ? stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))
              : Object.keys(OpportunityStageLabels).map((val) => (
                  <option key={val} value={val}>
                    {OpportunityStageLabels[val as OpportunityStage]}
                  </option>
                ))}
          </select>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as OpportunityType | "ALL")}
            className="rounded-lg border border-darknavy/15 bg-white px-2.5 py-1.5 text-xs font-medium text-darknavy focus:border-darknavy focus:outline-none"
          >
            <option value="ALL">All Deal Types</option>
            {Object.keys(OpportunityTypeLabels).map((val) => (
              <option key={val} value={val}>
                {OpportunityTypeLabels[val as OpportunityType]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Opportunities Data Table */}
      <div className="overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 text-left text-sm">
            <thead>
              <tr className="border-b border-darknavy/10 bg-darknavy/[0.02] text-xs font-semibold text-darknavy/60">
                <th className="px-4 py-3">Deal Details</th>
                <th className="px-4 py-3">Account / Client</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-center">Probability</th>
                <th className="px-4 py-3">Expected Close</th>
                <th className="px-4 py-3">Assigned To</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-darknavy/5 text-darknavy">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-sm text-darknavy/50">
                    Loading opportunities...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-sm text-darknavy/50">
                    No deals match the selected criteria.
                  </td>
                </tr>
              ) : (
                items.map((opp: Opportunity) => {
                  return (
                    <tr key={opp.id} className="hover:bg-darknavy/[0.015] transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-darknavy">{opp.title}</div>
                        <div className="text-xs text-darknavy/50 flex items-center gap-1.5">
                          <span>{opp.opportunityNo}</span>
                          <span>•</span>
                          <span>{OpportunityTypeLabels[opp.type]}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-darknavy">{opp.accountName}</div>
                        {opp.contactPerson && (
                          <div className="text-xs text-darknavy/50">{opp.contactPerson}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {(() => {
                          const matchedStage = resolveOpportunityStage(opp, stages);
                          const colorKey = matchedStage?.color || "sky";
                          const colorStyle = StageColorStyles[colorKey] ?? StageColorStyles.sky;
                          const stageDisplayName =
                            opp.customStageName ||
                            matchedStage?.name ||
                            OpportunityStageLabels[opp.stage] ||
                            opp.stage;

                          return (
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${colorStyle.badge}`}
                            >
                              {stageDisplayName}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-darknavy">
                        {formatCurrency(opp.amount)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-semibold text-darknavy/80">{opp.probability}%</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-darknavy/70">
                        <div className="flex items-center gap-1">
                          <Calendar className="size-3 text-darknavy/40" />
                          {formatDate(opp.expectedCloseDate)}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-darknavy/70">
                        {opp.assignedToName || "Unassigned"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(opp)}
                            className="rounded p-1 text-darknavy/50 hover:bg-darknavy/5 hover:text-darknavy"
                            title="Edit Opportunity"
                          >
                            <Edit2 className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(opp.id)}
                            className="rounded p-1 text-darknavy/50 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete Opportunity"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination footer */}
        <div className="flex items-center justify-between border-t border-darknavy/10 px-4 py-3 text-xs text-darknavy/60">
          <div>
            Showing <span className="font-semibold text-darknavy">{items.length}</span> of{" "}
            <span className="font-semibold text-darknavy">{totalCount}</span> opportunities
          </div>
          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="rounded border border-darknavy/15 px-2.5 py-1 text-xs font-medium disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-2">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="rounded border border-darknavy/15 px-2.5 py-1 text-xs font-medium disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-darknavy/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
            <h3 className="text-base font-bold text-darknavy">Archive Opportunity?</h3>
            <p className="mt-2 text-xs text-darknavy/70">
              Are you sure you want to archive this deal? It will be removed from your active
              pipeline.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="rounded-lg border border-darknavy/20 px-3 py-1.5 text-xs font-semibold text-darknavy hover:bg-darknavy/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteOpportunity(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Archive Deal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Form Modal */}
      <OpportunityFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        opportunity={editingOpportunity}
      />
    </div>
  );
}
