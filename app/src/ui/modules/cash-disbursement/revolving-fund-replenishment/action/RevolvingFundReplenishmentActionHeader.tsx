"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Edit3 } from "lucide-react";
import {
  RevolvingFundReplenishmentConfirmationDialogConfirmLabels,
  RevolvingFundReplenishmentConfirmationDialogTitles,
  RevolvingFundReplenishmentLink,
  RevolvingFundReplenishmentStatuses,
  canEditRevolvingFundReplenishment,
  getRevolvingFundReplenishmentEditLink,
  getRevolvingFundReplenishmentStatusDialogCopy,
} from "@/app/src/constants/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type {
  RevolvingFundReplenishmentActionPageState,
  RevolvingFundReplenishmentConfirmationAction,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { RevolvingFundReplenishmentActionHistory } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentActionHistory";
import { RevolvingFundReplenishmentStatusActions } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentStatusActions";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { AppCopyFromDropdown } from "@/app/src/ui/shared/transaction-setup/AppCopyFromDropdown";
import { ModuleActionButton } from "@/app/src/ui/shared/module/actions/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@/app/src/ui/shared/module/actions/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { ModuleStatusBadge } from "@/app/src/ui/shared/module/feedback/ModuleStatusBadge";
import { ReportPreviewAction } from "@/app/src/ui/shared/reports/Reports";

export function RevolvingFundReplenishmentActionHeader({
  hasApprovalSetup,
  onPreview,
  page,
}: {
  hasApprovalSetup: boolean;
  onPreview: () => void;
  page: RevolvingFundReplenishmentActionPageState;
}) {
  const [confirmation, setConfirmation] = useState<RevolvingFundReplenishmentConfirmationAction | null>(null);
  const transactionNo = page.record?.transactionNo ?? page.values.transactionNo;
  const isSaveAction = page.mode === "add" || page.mode === "edit";
  const statusDialogCopy =
    confirmation && confirmation !== "save" && confirmation !== "draft"
      ? getRevolvingFundReplenishmentStatusDialogCopy(
          confirmation,
          transactionNo,
          confirmation.startsWith("uncancel") ? getUncancelStatus(confirmation) : undefined,
        )
      : null;
  const title =
    page.mode === "add" ? (
      "Add Revolving Fund Replenishment"
    ) : (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span>
          {page.mode === "view" ? "View" : "Edit"} Revolving Fund Replenishment | {transactionNo}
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
            : "Prepare revolving fund voucher entries for replenishment."
        }
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            <Link href={RevolvingFundReplenishmentLink} className={moduleHeaderActionClassNames.secondary} onClick={page.saveDraft}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
            {page.mode !== "view" ? (
              <ModuleDraftDiscardAction
                hasChanges={page.hasDiscardableChanges}
                href={RevolvingFundReplenishmentLink}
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
                records={page.revolvingFundCopyFromRecords}
                restrictToSameParty={false}
                selectionMode="multiple"
                showClearSelection
                sources={["Revolving Fund"]}
                onApply={page.copyFromRevolvingFund}
              />
            ) : null}
            {page.mode !== "add" ? <RevolvingFundReplenishmentActionHistory record={page.record} /> : null}
            {page.mode === "view" && page.record ? (
              <>
                {canEditRevolvingFundReplenishment(page.record.status) ? (
                  <Link href={getRevolvingFundReplenishmentEditLink(page.record.id)} className={moduleHeaderActionClassNames.primary}>
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    Edit
                  </Link>
                ) : null}
                <RevolvingFundReplenishmentStatusActions
                  hasApprovalSetup={hasApprovalSetup}
                  record={page.record}
                  onRequestConfirmation={setConfirmation}
                />
              </>
            ) : null}
            {page.mode !== "view" ? (
              <ModuleActionButton
                disabled={page.isSubmitting || (page.mode === "edit" && page.isLoading)}
                label={isSaveAction ? "Save" : "Update"}
                onAction={() => {
                  if (page.validate(RevolvingFundReplenishmentStatuses.ForApproval)) {
                    setConfirmation("save");
                  }
                }}
                menuItems={
                  isSaveAction
                    ? [
                        {
                          label: "Save As Draft",
                          onSelect: () => {
                            if (page.validate(RevolvingFundReplenishmentStatuses.Draft)) {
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
          title={
            statusDialogCopy?.title ??
            (confirmation === "save" && !isSaveAction
              ? "Update Revolving Fund Replenishment?"
              : RevolvingFundReplenishmentConfirmationDialogTitles[confirmation])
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
            (confirmation === "save" && !isSaveAction ? "Update" : RevolvingFundReplenishmentConfirmationDialogConfirmLabels[confirmation])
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
              isSuccessful = await page.save(RevolvingFundReplenishmentStatuses.ForApproval);
            } else if (confirmation === "draft") {
              isSuccessful = await page.save(RevolvingFundReplenishmentStatuses.Draft);
            } else if (confirmation === "approve") {
              isSuccessful = await page.updateStatus(RevolvingFundReplenishmentStatuses.Saved);
            } else if (confirmation === "disapprove") {
              isSuccessful = await page.updateStatus(RevolvingFundReplenishmentStatuses.Disapproved);
            } else if (confirmation === "undoApprove" || confirmation === "undoDisapprove") {
              isSuccessful = await page.updateStatus(RevolvingFundReplenishmentStatuses.ForApproval);
            } else if (confirmation === "returnDraft") {
              isSuccessful = await page.updateStatus(RevolvingFundReplenishmentStatuses.Draft);
            } else if (confirmation.startsWith("uncancel")) {
              isSuccessful = await page.updateStatus(getUncancelStatus(confirmation));
            } else {
              isSuccessful = await page.updateStatus(RevolvingFundReplenishmentStatuses.Cancelled);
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

function getUncancelStatus(action: RevolvingFundReplenishmentConfirmationAction) {
  if (action === "uncancelForApproval") return RevolvingFundReplenishmentStatuses.ForApproval;
  if (action === "uncancelSaved") return RevolvingFundReplenishmentStatuses.Saved;
  if (action === "uncancelDisapproved") return RevolvingFundReplenishmentStatuses.Disapproved;
  return RevolvingFundReplenishmentStatuses.Draft;
}
