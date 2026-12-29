"use client";

import { CheckCircle2, Clock, Wallet, XCircle } from "lucide-react";
import { formatWorkspaceReturnAmount } from "@gr8books/frontend/platform/data/workspace/return-and-refund/WorkspaceReturnAndRefundData";
import { useMasterRefundRequestListPage } from "@gr8books/frontend/platform/hooks/master/refund-requests/useMasterRefundRequestListPage";
import { MasterRefundRequestReviewDialog } from "@gr8books/frontend/platform/ui/master/refund-requests/MasterRefundRequestReviewDialog";
import { MasterRefundRequestTable } from "@gr8books/frontend/platform/ui/master/refund-requests/MasterRefundRequestTable";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function MasterRefundRequestListPage() {
  const page = useMasterRefundRequestListPage();

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="card"
        titleAs="h1"
        eyebrow="Platform Financials"
        title="Refund Requests"
        description="Review return requests from subscriber companies. Approving sends the refund through PayMongo and removes the returned item."
      />
      <ModuleStatisticCards
        items={[
          { icon: Clock, label: "Pending review", helper: "Awaiting your review", tone: "amber", value: page.summary.pending },
          { icon: CheckCircle2, label: "Approved", helper: "Approved requests", tone: "emerald", value: page.summary.approved },
          { icon: XCircle, label: "Rejected", helper: "Declined requests", tone: "red", value: page.summary.rejected },
          { icon: Wallet, label: "Refunded amount", helper: "Succeeded refunds", tone: "blue", value: formatWorkspaceReturnAmount(page.summary.refundedAmount) },
        ]}
      />
      {page.error ? (
        <p role="alert" className="rounded-lg border border-coralpink/20 bg-coralpink/10 px-4 py-3 text-sm font-medium text-coralpink">
          {getApiErrorMessage(page.error, "Refund requests could not be loaded.")}
        </p>
      ) : (
        <MasterRefundRequestTable {...page} />
      )}
      <MasterRefundRequestReviewDialog {...page} />
      <AppDialog
        isOpen={page.retryTarget !== null}
        isPending={page.isRetrying}
        iconTone="question"
        title="Retry refund?"
        description={
          page.retryTarget
            ? `The refund of ${formatWorkspaceReturnAmount(page.retryTarget.approvedAmount ?? 0)} to ${page.retryTarget.companyName} failed. Send it through PayMongo again? The returned item was already removed.`
            : ""
        }
        confirmLabel="Retry refund"
        onCancel={page.closeRetry}
        onConfirm={page.confirmRetry}
      />
    </section>
  );
}
