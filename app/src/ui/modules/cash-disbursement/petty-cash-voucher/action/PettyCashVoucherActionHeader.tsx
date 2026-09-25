"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Edit3 } from "lucide-react";
import {
  PettyCashVoucherConfirmationDialogConfirmLabels,
  PettyCashVoucherConfirmationDialogTitles,
  PettyCashVoucherLink,
  PettyCashVoucherStatuses,
  canEditPettyCashVoucher,
  getPettyCashVoucherEditLink,
  getPettyCashVoucherStatusDialogCopy,
} from "@/app/src/constants/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import type {
  PettyCashVoucherActionPageState,
  PettyCashVoucherConfirmationAction,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { PettyCashVoucherActionHistory } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherActionHistory";
import { PettyCashVoucherStatusActions } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherStatusActions";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { ModuleActionButton } from "@/app/src/ui/shared/module/actions/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@/app/src/ui/shared/module/actions/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { ModuleStatusBadge } from "@/app/src/ui/shared/module/feedback/ModuleStatusBadge";
import { ReportPreviewAction } from "@/app/src/ui/shared/reports/Reports";

export function PettyCashVoucherActionHeader({ hasApprovalSetup, onPreview, page }: { hasApprovalSetup: boolean; onPreview: () => void; page: PettyCashVoucherActionPageState }) {
  const [confirmation, setConfirmation] = useState<PettyCashVoucherConfirmationAction | null>(null);
  const transactionNo = page.record?.transactionNo ?? page.values.transactionNo;
  const isSaveAction = page.mode === "add" || page.mode === "edit";
  const statusDialogCopy = confirmation && confirmation !== "save" && confirmation !== "draft"
    ? getPettyCashVoucherStatusDialogCopy(
        confirmation,
        transactionNo,
        confirmation.startsWith("uncancel") ? getUncancelStatus(confirmation) : undefined,
      )
    : null;
  const title =
    page.mode === "add" ? (
      "Add Petty Cash Voucher"
    ) : (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span>
          {page.mode === "view" ? "View" : "Edit"} Petty Cash Voucher | {transactionNo}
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
            ? "Review the voucher details, entries, and supporting files."
            : "Set up a custodian and petty cash transactions."
        }
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            <Link href={PettyCashVoucherLink} className={moduleHeaderActionClassNames.secondary} onClick={page.saveDraft}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
            {page.mode !== "view" ? (
              <ModuleDraftDiscardAction
                hasChanges={page.hasDiscardableChanges}
                href={PettyCashVoucherLink}
                mode={page.mode}
                onDiscard={page.discardDraft}
              />
            ) : null}
            <ReportPreviewAction onPreview={onPreview} />
            {page.mode !== "add" ? <PettyCashVoucherActionHistory record={page.record} /> : null}
            {page.mode === "view" && page.record ? (
              <>
                {canEditPettyCashVoucher(page.record.status) ? (
                  <Link href={getPettyCashVoucherEditLink(page.record.id)} className={moduleHeaderActionClassNames.primary}>
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    Edit
                  </Link>
                ) : null}
                <PettyCashVoucherStatusActions hasApprovalSetup={hasApprovalSetup} record={page.record} onRequestConfirmation={setConfirmation} />
              </>
            ) : null}
            {page.mode !== "view" ? (
              <ModuleActionButton
                disabled={page.isSubmitting}
                label={isSaveAction ? "Save" : "Update"}
                onAction={() => {
                  if (page.validate(PettyCashVoucherStatuses.ForApproval)) {
                    setConfirmation("save");
                  }
                }}
                menuItems={
                  isSaveAction
                    ? [
                        {
                          label: "Save As Draft",
                          onSelect: () => {
                            if (page.validate(PettyCashVoucherStatuses.Draft)) {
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
        <AppDialog
          isOpen
          title={statusDialogCopy?.title ?? (confirmation === "save" && !isSaveAction ? "Update Petty Cash Voucher?" : PettyCashVoucherConfirmationDialogTitles[confirmation])}
          description={statusDialogCopy?.description ?? (
            confirmation === "save"
              ? !isSaveAction ? `This will update ${transactionNo}.` : `This will save and submit ${transactionNo}.`
              : `This will save ${transactionNo} as draft.`
          )}
          confirmLabel={statusDialogCopy?.confirmLabel ?? (confirmation === "save" && !isSaveAction ? "Update" : PettyCashVoucherConfirmationDialogConfirmLabels[confirmation])}
          cancelLabel={statusDialogCopy ? "Keep Current Status" : "Cancel"}
          iconTone={
            statusDialogCopy?.iconTone ?? (confirmation === "save" ? isSaveAction ? "save" : "update" : "save")
          }
          isPending={page.isSubmitting}
          pendingLabel={
            statusDialogCopy?.pendingLabel ?? (confirmation === "save" && !isSaveAction ? "Updating..." : "Saving...")
          }
          tone={statusDialogCopy?.tone ?? "default"}
          onCancel={() => setConfirmation(null)}
          onConfirm={async () => {
            let isSuccessful = false;

            if (confirmation === "save") {
              isSuccessful = await page.save(PettyCashVoucherStatuses.ForApproval);
            } else if (confirmation === "draft") {
              isSuccessful = await page.save(PettyCashVoucherStatuses.Draft);
            } else if (confirmation === "approve") {
              isSuccessful = await page.updateStatus(PettyCashVoucherStatuses.Saved);
            } else if (confirmation === "disapprove") {
              isSuccessful = await page.updateStatus(PettyCashVoucherStatuses.Disapproved);
            } else if (confirmation === "undoApprove" || confirmation === "undoDisapprove") {
              isSuccessful = await page.updateStatus(PettyCashVoucherStatuses.ForApproval);
            } else if (confirmation === "returnDraft") {
              isSuccessful = await page.updateStatus(PettyCashVoucherStatuses.Draft);
            } else if (confirmation.startsWith("uncancel")) {
              isSuccessful = await page.updateStatus(getUncancelStatus(confirmation));
            } else {
              isSuccessful = await page.updateStatus(PettyCashVoucherStatuses.Cancelled);
            }

            if (isSuccessful) {
              setConfirmation(null);
            }
          }}
        />
      ) : null}
    </>
  );
}

function getUncancelStatus(action: PettyCashVoucherConfirmationAction) {
  if (action === "uncancelForApproval") return PettyCashVoucherStatuses.ForApproval;
  if (action === "uncancelSaved") return PettyCashVoucherStatuses.Saved;
  if (action === "uncancelDisapproved") return PettyCashVoucherStatuses.Disapproved;
  return PettyCashVoucherStatuses.Draft;
}
