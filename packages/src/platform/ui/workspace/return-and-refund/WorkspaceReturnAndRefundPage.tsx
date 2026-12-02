"use client";

import { CheckCircle2, Clock, Undo2, Wallet, XCircle } from "lucide-react";
import { useWorkspaceReturnAndRefundPage } from "@gr8books/frontend/platform/hooks/workspace/return-and-refund/useWorkspaceReturnAndRefundPage";
import { formatWorkspaceReturnAmount } from "@gr8books/frontend/platform/data/workspace/return-and-refund/WorkspaceReturnAndRefundData";
import { WorkspaceReturnRequestDialog } from "@gr8books/frontend/platform/ui/workspace/return-and-refund/WorkspaceReturnRequestDialog";
import { WorkspaceReturnRequestTable } from "@gr8books/frontend/platform/ui/workspace/return-and-refund/WorkspaceReturnRequestTable";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function WorkspaceReturnAndRefundPage() {
  const page = useWorkspaceReturnAndRefundPage();

  return (
    <section className="grid gap-5">
      <ModuleHeader
        variant="card"
        titleAs="h1"
        eyebrow="Workspace billing"
        title="Return & Refund"
        description="Request a return for a paid user, branch, satellite, or subscription. INTEGR8 reviews each request."
        actions={
          <button
            type="button"
            onClick={page.openDialog}
            disabled={page.returnableItems.length === 0}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-darknavy px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-darknavy/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            Request return
          </button>
        }
      />
      <ModuleStatisticCards
        items={[
          { icon: Clock, label: "Pending review", helper: "Awaiting INTEGR8", tone: "amber", value: page.summary.pending },
          { icon: CheckCircle2, label: "Approved", helper: "Approved requests", tone: "emerald", value: page.summary.approved },
          { icon: XCircle, label: "Rejected", helper: "Declined requests", tone: "red", value: page.summary.rejected },
          { icon: Wallet, label: "Refunded amount", helper: "Succeeded refunds", tone: "blue", value: formatWorkspaceReturnAmount(page.summary.refundedAmount) },
        ]}
      />
      {page.error ? (
        <p role="alert" className="rounded-lg border border-coralpink/20 bg-coralpink/10 px-4 py-3 text-sm font-medium text-coralpink">
          {getApiErrorMessage(page.error, "Return requests could not be loaded.")}
        </p>
      ) : (
        <WorkspaceReturnRequestTable requestCancel={page.requestCancel} table={page.table} />
      )}
      <WorkspaceReturnRequestDialog {...page} />
      <AppDialog
        isOpen={page.cancelTarget !== null}
        isPending={page.isCanceling}
        tone="danger"
        title="Cancel return request?"
        description={`The pending request for ${page.cancelTarget?.targetLabel ?? "this item"} will be canceled. You can submit a new one later.`}
        confirmLabel="Cancel request"
        cancelLabel="Keep request"
        pendingLabel="Canceling..."
        onCancel={page.closeCancel}
        onConfirm={page.confirmCancel}
      />
    </section>
  );
}
