"use client";

import { Plus, SlidersHorizontal } from "lucide-react";
import { usePipelinePage } from "../../hooks/pipeline/usePipelinePage";
import { PipelineSummaryCards } from "./PipelineSummaryCards";
import { PipelineToolbar } from "./PipelineToolbar";
import { PipelineBoardView } from "./board/PipelineBoardView";
import { PipelineTableView } from "./table/PipelineTableView";
import { ManageStagesModal } from "./modals/ManageStagesModal";
import { OpportunityDetailDrawer } from "./drawers/OpportunityDetailDrawer";
import { OpportunityFormModal } from "../commercial/opportunities/OpportunityFormModal";

export function PipelinePage() {
  const {
    viewMode,
    setViewMode,
    search,
    setSearch,
    dateRange,
    setDateRange,
    salesOwner,
    setSalesOwner,
    productFilter,
    setProductFilter,
    leadSourceFilter,
    setLeadSourceFilter,
    uniqueSalesOwners,
    uniqueProducts,
    uniqueLeadSources,
    stages,
    opportunities,
    summary,
    isLoading,
    handleDragEnd,
    isManageStagesOpen,
    setIsManageStagesOpen,
    isOpportunityModalOpen,
    editingOpportunity,
    activeDrawerOpportunity,
    setActiveDrawerOpportunity,
    handleOpenCreateModal,
    handleOpenEditModal,
    handleCloseOpportunityModal,
    handleDeleteOpportunity,
  } = usePipelinePage();

  return (
    <div className="mx-auto flex w-full max-w-[96rem] flex-col gap-6 p-4 sm:p-6">
      {/* Page Title & Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-darknavy">Pipeline</h1>
          <p className="text-sm text-darknavy/60">
            Track opportunities through the sales process.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsManageStagesOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-darknavy/20 bg-white px-3.5 py-2 text-xs font-semibold text-darknavy hover:bg-offwhite transition shadow-sm"
          >
            <SlidersHorizontal className="h-4 w-4 text-darknavy/60" />
            Manage Stages
          </button>

          <button
            type="button"
            onClick={() => handleOpenCreateModal()}
            className="inline-flex items-center gap-2 rounded-xl bg-skyblue px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-skyblue/90 transition"
          >
            <Plus className="h-4 w-4" />
            New Opportunity
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <PipelineSummaryCards
        openOpportunities={summary.openOpportunities}
        pipelineValue={summary.pipelineValue}
        weightedPipeline={summary.weightedPipeline}
      />

      {/* Filter and View Switcher Toolbar */}
      <PipelineToolbar
        search={search}
        onSearchChange={setSearch}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        salesOwner={salesOwner}
        onSalesOwnerChange={setSalesOwner}
        uniqueSalesOwners={uniqueSalesOwners}
        productFilter={productFilter}
        onProductFilterChange={setProductFilter}
        uniqueProducts={uniqueProducts}
        leadSourceFilter={leadSourceFilter}
        onLeadSourceFilterChange={setLeadSourceFilter}
        uniqueLeadSources={uniqueLeadSources}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onOpenManageStages={() => setIsManageStagesOpen(true)}
      />

      {/* Views: Board vs Table */}
      {viewMode === "board" ? (
        <PipelineBoardView
          stages={stages}
          opportunities={opportunities}
          onOpenDetails={(opp) => setActiveDrawerOpportunity(opp)}
          onOpenEdit={handleOpenEditModal}
          onDeleteOpportunity={handleDeleteOpportunity}
          onQuickAdd={(stage) => handleOpenCreateModal(stage)}
          onDropOpportunity={handleDragEnd}
          onOpenManageStages={() => setIsManageStagesOpen(true)}
        />
      ) : (
        <PipelineTableView
          opportunities={opportunities}
          stages={stages}
          onOpenDetails={(opp) => setActiveDrawerOpportunity(opp)}
          onOpenEdit={handleOpenEditModal}
          onDeleteOpportunity={handleDeleteOpportunity}
        />
      )}

      {/* Opportunity Creation & Edit Modal */}
      <OpportunityFormModal
        isOpen={isOpportunityModalOpen}
        onClose={handleCloseOpportunityModal}
        opportunity={editingOpportunity}
      />

      {/* User-defined Stage Configuration Modal */}
      <ManageStagesModal
        isOpen={isManageStagesOpen}
        onClose={() => setIsManageStagesOpen(false)}
        stages={stages}
      />

      {/* Opportunity Detail Drawer */}
      <OpportunityDetailDrawer
        opportunity={activeDrawerOpportunity}
        stages={stages}
        onClose={() => setActiveDrawerOpportunity(null)}
        onOpenEdit={(opp) => {
          setActiveDrawerOpportunity(null);
          handleOpenEditModal(opp);
        }}
        onDelete={handleDeleteOpportunity}
        onMoveStage={(opportunityId, stageId) => {
          handleDragEnd(opportunityId, stageId);
          // Update drawer opportunity state if open
          const targetStage = stages.find((s) => s.id === stageId);
          if (targetStage && activeDrawerOpportunity) {
            setActiveDrawerOpportunity({
              ...activeDrawerOpportunity,
              stageId: targetStage.id,
              customStageName: targetStage.name,
              probability: targetStage.defaultProbability,
              stageEnteredAt: new Date().toISOString(),
            });
          }
        }}
      />
    </div>
  );
}
