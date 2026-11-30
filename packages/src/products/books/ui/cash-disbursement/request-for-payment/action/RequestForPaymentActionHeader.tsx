"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Edit3 } from "lucide-react";
import {
  RequestForPaymentConfirmationDialogConfirmLabels,
  RequestForPaymentConfirmationDialogTitles,
  RequestForPaymentLink,
  RequestForPaymentCopyFromSources,
  RequestForPaymentStatuses,
  canEditRequestForPayment,
  getRequestForPaymentEditLink,
  getRequestForPaymentStatusDialogCopy,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import type {
  RequestForPaymentActionPageState,
  RequestForPaymentConfirmationAction,
} from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { useRequestForPaymentCopyFrom } from "@gr8books/frontend/products/books/hooks/cash-disbursement/request-for-payment/useRequestForPaymentCopyFrom";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { RequestForPaymentActionHistory } from "@gr8books/frontend/products/books/ui/cash-disbursement/request-for-payment/action/RequestForPaymentActionHistory";
import { useRequestForPaymentOverviewApproval } from "@gr8books/frontend/products/books/hooks/cash-disbursement/request-for-payment/useRequestForPaymentOverviewApproval";
import { RequestForPaymentStatusActions } from "@gr8books/frontend/products/books/ui/cash-disbursement/request-for-payment/action/RequestForPaymentStatusActions";
import { useApprovalSubmissionMessage } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";

export function RequestForPaymentActionHeader({ onPreview, page, copyFrom }: { onPreview: () => void; page: RequestForPaymentActionPageState; copyFrom: ReturnType<typeof useRequestForPaymentCopyFrom> }) {
  const [confirmation, setConfirmation] = useState<RequestForPaymentConfirmationAction | null>(null);
  const approvalMessage = useApprovalSubmissionMessage({
    moduleCode: "RFP", amount: page.totals.totalAmount, enabled: confirmation === "save", documentLabel: "request for payment", completedVerb: "approve",
  });
  const [disapprovalReason, setDisapprovalReason] = useState("");
  const transactionNo = page.record?.transactionNo ?? page.values.transactionNo;
  const approval = useRequestForPaymentOverviewApproval({
    enabled: Boolean(page.hasApprovalSetup) && page.record?.status === RequestForPaymentStatuses.forApproval,
    referenceId: page.record?.id,
    referenceNo: page.record?.transactionNo,
  });
  const title =
    page.mode === "add" ? (
      "Add Request for Payment"
    ) : (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span>
          {page.mode === "view" ? "View" : "Edit"} Request for Payment | {transactionNo}
        </span>
        <ModuleStatusBadge status={page.values.status} />
      </span>
    );

  return (
    <>
      <ModuleHeader
        variant="panel"
        title={title}
        titleAs="h1"
        description={
          page.mode === "view"
            ? "Review payment request details, line items, and file attachments."
            : "Set up payee details, schedule payment dates, and add request items."
        }
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            <Link href={RequestForPaymentLink} className={moduleHeaderActionClassNames.secondary} onClick={page.saveDraft}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
            {page.mode !== "view" ? (
              <ModuleDraftDiscardAction
                hasChanges={page.hasDiscardableChanges}
                href={RequestForPaymentLink}
                mode={page.mode}
                onDiscard={page.discardDraft}
              />
            ) : null}
            <ReportPreviewAction onPreview={onPreview} />
            {page.mode === "add" ? (
              <TransactionCopyFromDropdown
                density="compact"
                disabled={copyFrom.isApplying}
                isApplying={copyFrom.isApplying}
                isLoading={copyFrom.isLoading}
                lockedPartyName={page.values.partyName}
                restrictToSameParty
                records={copyFrom.records}
                targetLabel="request"
                sources={[...RequestForPaymentCopyFromSources]}
                onApply={copyFrom.apply}
                onOpen={copyFrom.refresh}
                onRefresh={copyFrom.refresh}
              />
            ) : null}
            {page.mode !== "add" ? <RequestForPaymentActionHistory record={page.record} /> : null}
            {page.mode === "view" && page.record ? (
              <>
                <RequestForPaymentStatusActions
                  canDecideApproval={approval.canDecide}
                  hasApprovalSetup={page.hasApprovalSetup}
                  isBusy={page.isSubmitting || approval.isPending}
                  record={page.record}
                  onRequestConfirmation={setConfirmation}
                />
                {canEditRequestForPayment(page.record.status) ? (
                  <Link href={getRequestForPaymentEditLink(page.record.id)} className={moduleHeaderActionClassNames.primary}>
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    Edit
                  </Link>
                ) : null}
              </>
            ) : null}
            {page.mode !== "view" ? (
              <ModuleActionButton
                disabled={page.isSubmitting}
                label={page.mode === "edit" ? "Update" : "Save"}
                onAction={() => {
                  const targetStatus = page.hasApprovalSetup
                    ? RequestForPaymentStatuses.forApproval
                    : RequestForPaymentStatuses.approved;
                  if (page.validate(targetStatus)) {
                    setConfirmation("save");
                  }
                }}
                menuItems={
                  page.mode === "add" || (page.mode === "edit" && page.values.status === RequestForPaymentStatuses.draft)
                    ? [
                        {
                          label: page.mode === "edit" ? "Update As Draft" : "Save As Draft",
                          onSelect: () => {
                            if (page.validate(RequestForPaymentStatuses.draft)) {
                              setConfirmation("draft");
                            }
                          },
                        },
                      ]
                    : undefined
                }
              />
            ) : null}
          </>
        }
      />

      {confirmation ? (
        (() => {
          const isStatusAction =
            confirmation === "approve" ||
            confirmation === "disapprove" ||
            confirmation === "returnDraft" ||
            confirmation === "undoApproval" ||
            confirmation === "undoDisapproval" ||
            confirmation === "cancel";
          const statusDialogCopy = isStatusAction
            ? getRequestForPaymentStatusDialogCopy(confirmation, transactionNo, page.record?.status)
            : null;

          return (
            <AppDialog
              isOpen
              title={
                confirmation === "save"
                  ? page.mode === "edit"
                    ? "Update Request for Payment"
                    : page.hasApprovalSetup
                      ? "Save and Submit Request for Payment"
                      : "Save Request for Payment"
                  : statusDialogCopy?.title ??
                    RequestForPaymentConfirmationDialogTitles[confirmation]
              }
              description={
                confirmation === "save"
                  ? approvalMessage ?? (page.mode === "edit"
                    ? `This will update ${transactionNo}.`
                    : page.hasApprovalSetup
                      ? `This will save and submit ${transactionNo}.`
                      : `This will save ${transactionNo}.`)
                  : statusDialogCopy?.description ??
                    "Are you sure you want to proceed with this action?"
              }
              confirmLabel={
                confirmation === "save"
                  ? page.mode === "edit"
                    ? "Update"
                    : page.hasApprovalSetup
                      ? "Save and Submit"
                      : "Save"
                  : statusDialogCopy?.confirmLabel ??
                    RequestForPaymentConfirmationDialogConfirmLabels[confirmation]
              }
              cancelLabel={statusDialogCopy?.cancelLabel ?? "Cancel"}
              tone={
                statusDialogCopy?.tone ??
                (confirmation === "approve" ? "success" : confirmation === "disapprove" ? "danger" : "default")
              }
              isConfirmDisabled={confirmation === "disapprove" && !disapprovalReason.trim()}
              isPending={page.isSubmitting || approval.isPending}
              content={
                confirmation === "disapprove" ? (
                  <label className="block text-left">
                    <span className="text-xs font-semibold uppercase tracking-wider text-darknavy/70">
                      Reason for Disapproval <span className="text-rose-500">*</span>
                    </span>
                    <textarea
                      value={disapprovalReason}
                      onChange={(e) => setDisapprovalReason(e.target.value)}
                      placeholder="Enter reason for disapproval..."
                      rows={3}
                      className="mt-1.5 w-full rounded-md border border-darknavy/15 p-2.5 text-sm text-darknavy outline-none focus:border-skyblue focus:ring-2 focus:ring-skyblue/15"
                    />
                  </label>
                ) : confirmation === "approve" ? (
                  <label className="block text-left">
                    <span className="text-sm font-semibold text-darknavy">Remarks</span>
                    <textarea
                      value={disapprovalReason}
                      onChange={(event) => setDisapprovalReason(event.target.value)}
                      placeholder="Add remarks for this action"
                      rows={3}
                      className="mt-2 min-h-24 w-full rounded-md border border-darknavy/15 p-3 text-sm text-darknavy outline-none shadow-sm placeholder:text-darknavy/35 focus:border-skyblue focus:ring-2 focus:ring-skyblue/15"
                    />
                  </label>
                ) : undefined
              }
              onCancel={() => {
                setConfirmation(null);
                setDisapprovalReason("");
              }}
              onConfirm={async () => {
                if (!confirmation) return;
                const action = confirmation;
                const reason = disapprovalReason.trim();

                if (action === "save") {
                  setConfirmation(null);
                  // The backend decides For Approval or Approved from the approval rule matching the amount.
                  await page.submitRecord(RequestForPaymentStatuses.forApproval);
                } else if (action === "draft") {
                  setConfirmation(null);
                  await page.submitRecord(RequestForPaymentStatuses.draft);
                } else if (action === "approve" || action === "disapprove") {
                  // Decide through the approval transaction so only the current approver can approve.
                  if (!(await approval.decide(action, reason))) return;
                  setConfirmation(null);
                  setDisapprovalReason("");
                } else if (action === "returnDraft") {
                  setConfirmation(null);
                  await page.updateStatus(RequestForPaymentStatuses.draft);
                } else if (action === "undoApproval" || action === "undoDisapproval") {
                  setConfirmation(null);
                  await page.updateStatus(RequestForPaymentStatuses.forApproval);
                } else if (action === "cancel") {
                  setConfirmation(null);
                  await page.updateStatus(RequestForPaymentStatuses.cancelled);
                }
              }}
            />
          );
        })()
      ) : null}
    </>
  );
}
