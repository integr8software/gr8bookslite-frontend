"use client";

import { ShieldCheck } from "lucide-react";
import { useApprovalManagementListPage } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalManagementListPage";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ApprovalManagementSidepanel } from "@gr8books/frontend/products/books/ui/approval-management/approval-rules/sidepanel/ApprovalManagementSidepanel";
import { ApprovalManagementEditor } from "@gr8books/frontend/products/books/ui/approval-management/approval-rules/workflow-details/ApprovalManagementEditor";

export function ApprovalManagementShell() {
  const page = useApprovalManagementListPage();

  return (
    <section className="approval-management-shell grid min-h-0 gap-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Approval Management"
        description="Maintain approval matrices with amount limits and staged approvers."
        eyebrow={
          <>
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            System administration
          </>
        }
      />

      <div className="approval-management-list-page grid min-h-[38rem] min-w-0 items-stretch overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm xl:grid-cols-[minmax(22rem,0.85fr)_minmax(0,1.35fr)]">
        <ApprovalManagementSidepanel
          isLoading={page.isLoading}
          query={page.query}
          selectedWorkflowId={page.selectedWorkflowId}
          statusFilter={page.statusFilter}
          workflows={page.workflows}
          onQueryChange={page.handleQueryChange}
          onSelectWorkflow={page.handleSelectWorkflow}
          onStatusFilterChange={page.handleStatusFilterChange}
        />

        <ApprovalManagementEditor
          approverNameById={page.approverNameById}
          derivedApprovalLevelCount={page.derivedApprovalLevelCount}
          errors={page.errors}
          hasWorkflowChanges={page.hasWorkflowChanges}
          isApproverSetupsLoading={page.isApproverSetupsLoading}
          isLoading={page.isLoading}
          isMutating={page.isMutating}
          selectedApproverType={page.selectedApproverType}
          selectedWorkflow={page.selectedWorkflow}
          values={page.values}
          visibleApproverSetupRecords={page.visibleApproverSetupRecords}
          onAddAmountConditionRule={page.addAmountConditionRule}
          onAmountConditionModeChange={page.updateAmountConditionMode}
          onApproverTypeChange={page.setSelectedApproverType}
          onRemoveAmountConditionRule={page.removeAmountConditionRule}
          onRoutingRuleFieldChange={page.updateRoutingRuleField}
          onRoutingRuleStageMove={page.moveRoutingRuleStage}
          onSubmit={page.handleSubmit}
        />
      </div>
    </section>
  );
}
