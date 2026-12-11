"use client";

import { ClipboardCheck } from "lucide-react";
import { CashAdvanceApprovalTable } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceApprovalTable";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ApprovalTransactionPreview } from "./ApprovalTransactionPreview";
import { ApprovalTransactionTableRow } from "./ApprovalTransactionTableRow";
import { ApprovalTransactionsToolbar } from "./ApprovalTransactionsToolbar";
import { ApprovalTransactionsMobileInbox } from "./ApprovalTransactionsMobileInbox";
import { useApprovalTransactions } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalTransactions";
import type { ApprovalTransactionRow } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";

export function ApprovalTransactions() {
  const transactions = useApprovalTransactions();

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-5 md:grid md:flex-none">
      <div className="hidden md:block">
        <ModuleHeader
          variant="panel"
          titleAs="h1"
          title="Approval Transactions"
          description="Review approval transactions by module, rule, and approver."
          eyebrow={
            <>
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Approval management
            </>
          }
        />
      </div>

      <ApprovalTransactionsMobileInbox
        rows={transactions.mobileRows}
        summaryRows={transactions.allRows}
        pendingCount={transactions.mobilePendingCount}
        allTransactionsCount={transactions.mobileAllTransactionCount}
        canMonitorAll={transactions.canMonitorAll}
        tab={transactions.mobileTab}
        visibleCount={transactions.mobileVisibleCount}
        filtersOpen={transactions.mobileFiltersOpen}
        query={transactions.query}
        moduleOptions={transactions.moduleOptions}
        ruleOptions={transactions.ruleOptions}
        approverOptions={transactions.approverOptions}
        selectedModuleCode={transactions.selectedModuleCode}
        selectedRuleId={transactions.selectedRuleId}
        selectedApproverId={transactions.selectedApproverId}
        selectedDateRange={transactions.selectedDateRange}
        activeCompanyName={transactions.activeCompanyName}
        isLoading={transactions.transactionsQuery.isLoading}
        isRefreshing={transactions.transactionsQuery.isFetching}
        onTabChange={transactions.setMobileTab}
        onVisibleCountChange={transactions.setMobileVisibleCount}
        onFiltersOpenChange={transactions.setMobileFiltersOpen}
        onQueryChange={transactions.setQuery}
        onModuleChange={transactions.setSelectedModuleCode}
        onRuleChange={transactions.setSelectedRuleId}
        onApproverChange={transactions.setSelectedApproverId}
        onDateRangeChange={transactions.setSelectedDateRange}
        onRefresh={() => void transactions.transactionsQuery.refetch()}
        onReview={transactions.setPreviewTransaction}
      />

      <div className="hidden min-w-0 md:block">
        <ModuleTable<ApprovalTransactionRow>
          emptyDescription="Select a module, rule, or approver with available approval transactions."
          emptyIcon={<ClipboardCheck className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No approval transactions found"
          isLoading={transactions.transactionsQuery.isLoading}
          isSyncing={transactions.transactionsQuery.isFetching}
          lastSyncedAt={transactions.transactionsQuery.dataUpdatedAt || null}
          maxHeightClassName="max-h-[38rem]"
          minWidthClassName="min-w-[92rem]"
          pageSizeOptions={[5, 10, 15, 20]}
          paginationLabel="transactions"
          paginationStorageKey="approval-transactions"
          table={transactions.table}
          tableTitle="Module Transactions"
          toolbar={
            <ApprovalTransactionsToolbar
              approverOptions={transactions.approverOptions}
              isRefreshing={transactions.transactionsQuery.isFetching}
              moduleOptions={transactions.moduleOptions}
              query={transactions.query}
              ruleOptions={transactions.ruleOptions}
              selectedApproverId={transactions.selectedApproverId}
              selectedModuleCode={transactions.selectedModuleCode}
              selectedRuleId={transactions.selectedRuleId}
              onApproverChange={transactions.setSelectedApproverId}
              onModuleChange={transactions.setSelectedModuleCode}
              onQueryChange={transactions.setQuery}
              onRefresh={() => void transactions.transactionsQuery.refetch()}
              onRuleChange={transactions.setSelectedRuleId}
            />
          }
          renderRow={(row) => (
            <ApprovalTransactionTableRow key={row.id} record={row.original} onPreview={transactions.setPreviewTransaction} />
          )}
        />
      </div>

      <ApprovalTransactionPreview
        isApproving={transactions.approveMutation.isPending}
        isDisapproving={transactions.disapproveMutation.isPending}
        isReturning={transactions.returnMutation.isPending}
        record={transactions.previewTransaction}
        onApprove={(record) => transactions.openActionDialog("approve", record)}
        onClose={() => transactions.setPreviewTransaction(null)}
        onDisapprove={(record) => transactions.openActionDialog("disapprove", record)}
        onReturn={(record) => transactions.openActionDialog("return", record)}
      />

      <AppDialog
        maxWidthClassName={transactions.canSetApprovedAmount ? "max-w-3xl" : undefined}
        cancelLabel="Cancel"
        confirmLabel={
          transactions.actionDialog?.action === "return"
            ? "Return for Revision"
            : transactions.actionDialog?.action === "disapprove"
              ? "Reject"
              : "Approve"
        }
        description={
          transactions.actionDialog?.action === "return"
            ? "This will send the transaction back to the requester as a draft for corrections."
            : transactions.actionDialog?.action === "disapprove"
              ? "Are you sure you want to reject this transaction?"
              : "Are you sure you want to approve this transaction?"
        }
        iconTone={
          transactions.actionDialog?.action === "return"
            ? "undo"
            : transactions.actionDialog?.action === "disapprove"
              ? "disapprove"
              : "approve"
        }
        isOpen={Boolean(transactions.actionDialog)}
        isPending={transactions.approveMutation.isPending || transactions.disapproveMutation.isPending || transactions.returnMutation.isPending}
        isConfirmDisabled={Boolean(transactions.cashAdvanceApproval.error || transactions.cashAdvanceApproval.isLoading)}
        pendingLabel={
          transactions.actionDialog?.action === "return"
            ? "Returning..."
            : transactions.actionDialog?.action === "disapprove"
              ? "Rejecting..."
              : "Approving..."
        }
        title={transactions.actionDialog?.record ? `${transactions.actionDialog.record.referenceNo}` : "Approval Transaction"}
        tone={transactions.actionDialog?.action === "return" ? "warning" : transactions.actionDialog?.action === "disapprove" ? "danger" : "success"}
        content={
          transactions.actionDialog ? (
            <>
              {transactions.canSetApprovedAmount ? (
                <CashAdvanceApprovalTable
                  rows={transactions.cashAdvanceApproval.rows}
                  rowApproval={{ ...transactions.cashAdvanceApproval.rowApproval, disabled: transactions.approveMutation.isPending }}
                  error={transactions.cashAdvanceApproval.error}
                  isLoading={transactions.cashAdvanceApproval.isLoading}
                />
              ) : null}
              {transactions.cashAdvanceApproval.isLoading ? (
                <p role="status" className="mb-3 text-sm">
                  Loading approval settings...
                </p>
              ) : null}
              {!transactions.canSetApprovedAmount && transactions.cashAdvanceApproval.error ? (
                <p role="alert" className="mb-3 text-sm text-coralpink">
                  {transactions.cashAdvanceApproval.error}
                </p>
              ) : null}
              <label className="block text-left">
                <span className="text-sm font-semibold text-darknavy">
                  Remarks{transactions.actionDialog.action === "approve" ? "" : <span className="text-rose-600"> *</span>}
                </span>
                <AppLimitedTextarea
                  id="approval-transaction-action-remarks"
                  value={transactions.actionDialog.remarks}
                  rows={4}
                  placeholder={
                    transactions.actionDialog.action === "return"
                      ? "Explain what needs to be revised"
                      : transactions.actionDialog.action === "disapprove"
                        ? "Explain why this transaction is rejected"
                        : "Add optional remarks for this approval"
                  }
                  disabled={transactions.approveMutation.isPending || transactions.disapproveMutation.isPending || transactions.returnMutation.isPending}
                  className="mt-2 min-h-24 w-full resize-none rounded-md border border-darknavy/10 bg-white px-3 py-2 text-sm font-medium text-darknavy shadow-sm outline-none transition placeholder:text-darknavy/28 focus:border-skyblue focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-darknavy/5"
                  onChange={(event) => transactions.updateActionRemarks(event.target.value)}
                />
              </label>
            </>
          ) : null
        }
        onCancel={transactions.cancelActionDialog}
        onConfirm={transactions.confirmActionDialog}
      />
    </section>
  );
}
