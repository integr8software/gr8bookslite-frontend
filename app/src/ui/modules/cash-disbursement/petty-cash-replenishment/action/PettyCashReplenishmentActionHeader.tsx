"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Ban, Edit3, Undo2 } from "lucide-react";
import {
  PettyCashReplenishmentConfirmationDialogConfirmLabels,
  PettyCashReplenishmentConfirmationDialogTitles,
  PettyCashReplenishmentLink,
  PettyCashReplenishmentStatuses,
  canEditPettyCashReplenishment,
  getPettyCashReplenishmentEditLink,
  getPettyCashReplenishmentStatusDialogCopy,
} from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type {
  PettyCashReplenishmentActionPageState,
  PettyCashReplenishmentConfirmationAction,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { PettyCashReplenishmentStatusActions } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentStatusActions";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { AppCopyFromDropdown } from "@/app/src/ui/shared/transaction-setup/AppCopyFromDropdown";
import { ModuleActionButton } from "@/app/src/ui/shared/module/actions/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@/app/src/ui/shared/module/actions/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { ModuleStatusBadge } from "@/app/src/ui/shared/module/feedback/ModuleStatusBadge";
import { ReportPreviewAction } from "@/app/src/ui/shared/reports/Reports";

export function PettyCashReplenishmentActionHeader({
  hasApprovalSetup,
  onPreview,
  page,
}: {
  hasApprovalSetup: boolean;
  onPreview: () => void;
  page: PettyCashReplenishmentActionPageState;
}) {
  const [confirmation, setConfirmation] = useState<PettyCashReplenishmentConfirmationAction | null>(null);
  const transactionNo = page.record?.transactionNo ?? page.values.transactionNo;
  const isSaveAction = page.mode === "add" || page.mode === "edit";
  const statusDialogCopy =
    confirmation && confirmation !== "save" && confirmation !== "draft"
      ? getPettyCashReplenishmentStatusDialogCopy(
          confirmation,
          transactionNo,
          confirmation.startsWith("uncancel") ? getUncancelStatus(confirmation) : undefined,
        )
      : null;
  const title =
    page.mode === "add" ? (
      "Add Petty Cash Replenishment"
    ) : (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span>
          {page.mode === "view" ? "View" : "Edit"} Petty Cash Replenishment | {transactionNo}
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
            ? "Review replenishment details, entries, and supporting files."
            : "Prepare petty cash voucher entries for replenishment."
        }
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            <Link href={PettyCashReplenishmentLink} className={moduleHeaderActionClassNames.secondary} onClick={page.saveDraft}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
            {page.mode === "view" && page.record && page.record.status !== PettyCashReplenishmentStatuses.Cancelled ? (
              <ModuleActionButton
                variant="secondary"
                icon={Ban}
                label="Cancel"
                disabled={page.isSubmitting}
                onAction={() => setConfirmation("cancel")}
              />
            ) : null}
            {page.mode !== "view" ? (
              <ModuleDraftDiscardAction
                hasChanges={page.hasDiscardableChanges}
                href={PettyCashReplenishmentLink}
                mode={page.mode}
                onDiscard={page.discardDraft}
              />
            ) : null}
            <ReportPreviewAction onPreview={onPreview} />
            {page.mode === "add" ? (
              <AppCopyFromDropdown
                enableSourceSearch
                displayMode="petty-cash-voucher"
                lockedPartyName={page.values.partyName}
                records={page.pettyCashVoucherCopyFromRecords}
                restrictToSameParty={false}
                selectionMode="multiple"
                showClearSelection
                sources={["Petty Cash Voucher"]}
                onApply={page.copyFromPettyCashVoucher}
              />
            ) : null}
            {page.mode === "view" && page.record ? (
              <>
                {canEditPettyCashReplenishment(page.record.status) ? (
                  <Link href={getPettyCashReplenishmentEditLink(page.record.id)} className={moduleHeaderActionClassNames.primary}>
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    Edit
                  </Link>
                ) : null}
                <PettyCashReplenishmentStatusActions
                  hasApprovalSetup={hasApprovalSetup}
                  record={page.record}
                  onRequestConfirmation={setConfirmation}
                />
              </>
            ) : null}
            {page.mode === "view" && page.record?.status === PettyCashReplenishmentStatuses.ForApproval ? (
              <ModuleActionButton
                variant="secondary"
                icon={Undo2}
                label="Return to Draft"
                disabled={page.isSubmitting}
                onAction={() => setConfirmation("returnDraft")}
              />
            ) : null}
            {page.mode !== "view" ? (
              <>
                {page.mode === "add" ? (
                  <ModuleActionButton
                    variant="secondary"
                    label="Save As Draft"
                    disabled={page.isSubmitting}
                    onAction={() => {
                      if (page.validate(PettyCashReplenishmentStatuses.Draft)) setConfirmation("draft");
                    }}
                  />
                ) : null}
                <ModuleActionButton
                  disabled={page.isSubmitting || (page.mode === "edit" && page.isLoading)}
                  label={isSaveAction ? "Save" : "Update"}
                  onAction={() => {
                    if (page.validate(PettyCashReplenishmentStatuses.ForApproval)) setConfirmation("save");
                  }}
                />
              </>
            ) : null}
          </>
        }
      />
      {confirmation ? (
        <AppDialog
          isOpen
          title={
            statusDialogCopy?.title ??
            (confirmation === "save" && !isSaveAction
              ? "Update Petty Cash Replenishment?"
              : PettyCashReplenishmentConfirmationDialogTitles[confirmation])
          }
          description={
            statusDialogCopy?.description ??
            (confirmation === "save"
              ? !isSaveAction
                ? `This will update ${transactionNo}.`
                : `This will save and submit ${transactionNo}.`
              : `This will save ${transactionNo} as draft.`)
          }
          confirmLabel={
            statusDialogCopy?.confirmLabel ??
            (confirmation === "save" && !isSaveAction ? "Update" : PettyCashReplenishmentConfirmationDialogConfirmLabels[confirmation])
          }
          cancelLabel={statusDialogCopy ? "Keep Current Status" : "Cancel"}
          iconTone={statusDialogCopy?.iconTone ?? (confirmation === "save" ? (isSaveAction ? "save" : "update") : "save")}
          isPending={page.isSubmitting}
          pendingLabel={statusDialogCopy?.pendingLabel ?? (confirmation === "save" && !isSaveAction ? "Updating..." : "Saving...")}
          tone={statusDialogCopy?.tone ?? "default"}
          onCancel={() => setConfirmation(null)}
          onConfirm={async () => {
            let isSuccessful = false;

            if (confirmation === "save") {
              isSuccessful = await page.save(PettyCashReplenishmentStatuses.ForApproval);
            } else if (confirmation === "draft") {
              isSuccessful = await page.save(PettyCashReplenishmentStatuses.Draft);
            } else if (confirmation === "approve") {
              isSuccessful = await page.updateStatus(PettyCashReplenishmentStatuses.Saved);
            } else if (confirmation === "disapprove") {
              isSuccessful = await page.updateStatus(PettyCashReplenishmentStatuses.Disapproved);
            } else if (confirmation === "undoApprove" || confirmation === "undoDisapprove") {
              isSuccessful = await page.updateStatus(PettyCashReplenishmentStatuses.ForApproval);
            } else if (confirmation === "returnDraft") {
              isSuccessful = await page.updateStatus(PettyCashReplenishmentStatuses.Draft);
            } else if (confirmation.startsWith("uncancel")) {
              isSuccessful = await page.updateStatus(getUncancelStatus(confirmation));
            } else {
              isSuccessful = await page.updateStatus(PettyCashReplenishmentStatuses.Cancelled);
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

function getUncancelStatus(action: PettyCashReplenishmentConfirmationAction) {
  if (action === "uncancelForApproval") return PettyCashReplenishmentStatuses.ForApproval;
  if (action === "uncancelSaved") return PettyCashReplenishmentStatuses.Saved;
  if (action === "uncancelDisapproved") return PettyCashReplenishmentStatuses.Disapproved;
  return PettyCashReplenishmentStatuses.Draft;
}
