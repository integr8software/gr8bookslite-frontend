"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Edit3 } from "lucide-react";
import {
  AdvancesToSuppliersConfirmationDialogTitles,
  AdvancesToSuppliersConfirmationDialogConfirmLabels,
  AdvancesToSuppliersLink,
  AdvancesToSuppliersStatuses,
  canEditAdvancesToSuppliers,
  getAdvancesToSuppliersEditLink,
  getAdvancesToSuppliersStatusDialogCopy,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersConstants";
import type {
  AdvancesToSuppliersActionPageState,
  AdvancesToSuppliersConfirmationAction,
} from "@gr8books/frontend/products/books/types/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersTypes";
import { AdvancesToSuppliersActionHistory } from "@gr8books/frontend/products/books/ui/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersActionHistory";
import { AdvancesToSuppliersStatusActions } from "@gr8books/frontend/products/books/ui/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersStatusActions";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";

export function AdvancesToSuppliersActionHeader({ onPreview, page }: { onPreview: () => void; page: AdvancesToSuppliersActionPageState }) {
  const [confirmation, setConfirmation] = useState<AdvancesToSuppliersConfirmationAction | null>(null);
  const [disapprovalReason, setDisapprovalReason] = useState("");
  const transactionNo = page.record?.transactionNo ?? page.values.transactionNo;
  const isDraftEdit = page.mode === "edit" && page.record?.status === AdvancesToSuppliersStatuses.Draft;
  const isSaveAction = page.mode === "add" || isDraftEdit;
  const title =
    page.mode === "add" ? (
      "Add Advances to Suppliers"
    ) : (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span>
          {page.mode === "view" ? "View" : "Edit"} Advances to Suppliers | {transactionNo}
        </span>
        <ModuleStatusBadge status={page.values.status} />
      </span>
    );

  return (
    <>
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={title}
        description={
          page.mode === "view" ? "Review supplier advance details and supporting files." : "Record a purchase-order advance for a supplier."
        }
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            <Link href={AdvancesToSuppliersLink} className={moduleHeaderActionClassNames.secondary} onClick={page.saveDraft}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
            {page.mode !== "view" ? (
              <ModuleDraftDiscardAction
                hasChanges={page.hasDiscardableChanges}
                href={AdvancesToSuppliersLink}
                mode={page.mode}
                onDiscard={page.discardDraft}
              />
            ) : null}
            <ReportPreviewAction onPreview={onPreview} />
            {page.mode === "add" ? (
              <TransactionCopyFromDropdown
                density="compact"
                onOpen={page.refreshCopyFromRecords}
                isLoading={page.isCopyFromLoading}
                records={page.purchaseOrderCopyRecords}
                selectionMode="single"
                sources={["Purchase Order"]}
                onApply={page.copyFromPurchaseOrder}
                onRefresh={page.refreshCopyFromRecords}
              />
            ) : null}
            {page.mode !== "add" ? <AdvancesToSuppliersActionHistory record={page.record ?? undefined} /> : null}
            {page.mode === "view" && page.record ? (
              <>
                <AdvancesToSuppliersStatusActions
                  hasApprovalSetup={page.hasApprovalSetup}
                  record={page.record}
                  onRequestConfirmation={setConfirmation}
                />
                {canEditAdvancesToSuppliers(page.record.status) ? (
                  <Link href={getAdvancesToSuppliersEditLink(page.record.id)} className={moduleHeaderActionClassNames.primary}>
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    Edit
                  </Link>
                ) : null}
              </>
            ) : null}
            {page.mode !== "view" ? (
              <ModuleActionButton
                disabled={page.isSubmitting}
                label={isSaveAction ? "Save" : "Update"}
                onAction={() => {
                  const targetStatus = page.hasApprovalSetup
                    ? AdvancesToSuppliersStatuses.ForApproval
                    : AdvancesToSuppliersStatuses.Posted;
                  if (page.validate(targetStatus)) {
                    setConfirmation("save");
                  }
                }}
                menuItems={
                  page.mode === "add" || (page.mode === "edit" && page.values.status === AdvancesToSuppliersStatuses.Draft)
                    ? [
                        {
                          label: page.mode === "edit" ? "Update As Draft" : "Save As Draft",
                          onSelect: () => {
                            if (page.validate(AdvancesToSuppliersStatuses.Draft)) {
                              setConfirmation("draft");
                            }
                          },
                        },
                      ]
                    : []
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
            confirmation === "undoDisapproval" ||
            confirmation === "cancel";
          const statusDialogCopy = isStatusAction
            ? getAdvancesToSuppliersStatusDialogCopy(confirmation, transactionNo, page.record?.status)
            : null;

          return (
            <AppDialog
              isOpen
              title={
                statusDialogCopy?.title ??
                (confirmation === "save" && !isSaveAction
                  ? "Update Advances to Suppliers?"
                  : AdvancesToSuppliersConfirmationDialogTitles[confirmation as keyof typeof AdvancesToSuppliersConfirmationDialogTitles])
              }
              description={
                statusDialogCopy?.description ??
                (confirmation === "save"
                  ? !isSaveAction
                    ? `This will update ${transactionNo}.`
                    : page.hasApprovalSetup
                      ? `This will save and submit ${transactionNo}.`
                      : `This will save ${transactionNo}.`
                  : `This will save ${transactionNo} as draft.`)
              }
              confirmLabel={
                statusDialogCopy?.confirmLabel ??
                (confirmation === "save" && !isSaveAction
                  ? "Update"
                  : confirmation === "save" && !page.hasApprovalSetup
                    ? "Save"
                    : AdvancesToSuppliersConfirmationDialogConfirmLabels[confirmation as keyof typeof AdvancesToSuppliersConfirmationDialogConfirmLabels])
              }
              cancelLabel={statusDialogCopy?.cancelLabel ?? "Cancel"}
              iconTone={
                (confirmation === "save" ? (isSaveAction ? "save" : "update") : confirmation === "draft" ? "save" : undefined)
              }
              isPending={page.isSubmitting}
              pendingLabel={
                (confirmation === "save" && !isSaveAction ? "Updating..." : "Saving...")
              }
              tone={
                statusDialogCopy?.tone ??
                (confirmation === "approve"
                  ? "success"
                  : confirmation === "disapprove"
                    ? "danger"
                    : confirmation === "cancel"
                      ? "warning"
                      : "default")
              }
              isConfirmDisabled={confirmation === "disapprove" && !disapprovalReason.trim()}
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
                ) : undefined
              }
              onCancel={() => {
                setConfirmation(null);
                setDisapprovalReason("");
              }}
              onConfirm={async () => {
                if (confirmation === "save") {
                  const targetStatus = page.hasApprovalSetup
                    ? AdvancesToSuppliersStatuses.ForApproval
                    : AdvancesToSuppliersStatuses.Posted;
                  const ok = await page.save(targetStatus);
                  if (ok) setConfirmation(null);
                } else if (confirmation === "draft") {
                  const ok = await page.save(AdvancesToSuppliersStatuses.Draft);
                  if (ok) setConfirmation(null);
                } else if (confirmation === "approve") {
                  const ok = await page.updateStatus(AdvancesToSuppliersStatuses.Posted);
                  if (ok) setConfirmation(null);
                } else if (confirmation === "disapprove") {
                  const ok = await page.updateStatus(AdvancesToSuppliersStatuses.Disapproved, disapprovalReason.trim());
                  if (ok) {
                    setConfirmation(null);
                    setDisapprovalReason("");
                  }
                } else if (confirmation === "returnDraft") {
                  const ok = await page.updateStatus(AdvancesToSuppliersStatuses.Draft);
                  if (ok) setConfirmation(null);
                } else if (confirmation === "undoDisapproval") {
                  const ok = await page.updateStatus(AdvancesToSuppliersStatuses.ForApproval);
                  if (ok) setConfirmation(null);
                } else if (confirmation === "cancel") {
                  const ok = await page.updateStatus(AdvancesToSuppliersStatuses.Cancelled);
                  if (ok) setConfirmation(null);
                }
              }}
            />
          );
        })()
      ) : null}
    </>
  );
}
