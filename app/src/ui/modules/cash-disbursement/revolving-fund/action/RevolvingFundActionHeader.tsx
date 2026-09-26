"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Edit3, FileText } from "lucide-react";
import {
  RevolvingFundConfirmationDialogConfirmLabels,
  RevolvingFundConfirmationDialogTitles,
  RevolvingFundLink,
  RevolvingFundStatuses,
  canEditRevolvingFund,
  getRevolvingFundEditLink,
  getRevolvingFundStatusDialogCopy,
} from "@/app/src/constants/modules/cash-disbursement/revolving-fund/RevolvingFundConstants";
import type {
  RevolvingFundActionPageState,
  RevolvingFundConfirmationAction,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { RevolvingFundStatusActions } from "@/app/src/ui/modules/cash-disbursement/revolving-fund/action/RevolvingFundStatusActions";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { ModuleActionButton } from "@/app/src/ui/shared/module/actions/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@/app/src/ui/shared/module/actions/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { ModuleStatusBadge } from "@/app/src/ui/shared/module/feedback/ModuleStatusBadge";
import { ReportPreviewAction } from "@/app/src/ui/shared/reports/Reports";

export function RevolvingFundActionHeader({
  hasApprovalSetup,
  onPreview,
  page,
}: {
  hasApprovalSetup: boolean;
  onPreview: () => void;
  page: RevolvingFundActionPageState;
}) {
  const [confirmation, setConfirmation] = useState<RevolvingFundConfirmationAction | null>(null);
  const transactionNo = page.record?.transactionNo ?? page.values.transactionNo;
  const isSaveAction = page.mode === "add";
  const statusDialogCopy =
    confirmation && confirmation !== "save" && confirmation !== "draft"
      ? getRevolvingFundStatusDialogCopy(
          confirmation,
          transactionNo,
          confirmation.startsWith("uncancel") ? getUncancelStatus(confirmation) : undefined,
        )
      : null;
  const title =
    page.mode === "add" ? (
      "Add Revolving Fund"
    ) : (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span>
          {page.mode === "view" ? "View" : "Edit"} Revolving Fund | {transactionNo}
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
            ? "Review the fund details, entries, and supporting files."
            : "Set up a custodian and revolving fund transactions."
        }
        eyebrow={
          <>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement document
          </>
        }
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            <Link href={RevolvingFundLink} className={moduleHeaderActionClassNames.secondary} onClick={page.saveDraft}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
            {page.mode !== "view" ? (
              <ModuleDraftDiscardAction
                hasChanges={page.hasDiscardableChanges}
                href={RevolvingFundLink}
                mode={page.mode}
                onDiscard={page.discardDraft}
              />
            ) : null}
            <ReportPreviewAction onPreview={onPreview} />
            {page.mode === "view" && page.record ? (
              <>
                {canEditRevolvingFund(page.record.status) ? (
                  <Link href={getRevolvingFundEditLink(page.record.id)} className={moduleHeaderActionClassNames.primary}>
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    Edit
                  </Link>
                ) : null}
                <RevolvingFundStatusActions
                  hasApprovalSetup={hasApprovalSetup}
                  record={page.record}
                  onRequestConfirmation={setConfirmation}
                />
              </>
            ) : null}
            {page.mode !== "view" ? (
              <ModuleActionButton
                disabled={page.isSubmitting}
                label={isSaveAction ? "Save" : "Update"}
                onAction={() => {
                  if (page.validate(RevolvingFundStatuses.ForApproval)) {
                    setConfirmation("save");
                  }
                }}
                menuItems={
                  isSaveAction
                    ? [
                        {
                          label: "Save As Draft",
                          onSelect: () => {
                            if (page.validate(RevolvingFundStatuses.Draft)) {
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
            (confirmation === "save" && !isSaveAction ? "Update Revolving Fund?" : RevolvingFundConfirmationDialogTitles[confirmation])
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
            (confirmation === "save" && !isSaveAction ? "Update" : RevolvingFundConfirmationDialogConfirmLabels[confirmation])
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
              isSuccessful = await page.save(RevolvingFundStatuses.ForApproval);
            } else if (confirmation === "draft") {
              isSuccessful = await page.save(RevolvingFundStatuses.Draft);
            } else if (confirmation === "approve") {
              isSuccessful = await page.updateStatus(RevolvingFundStatuses.Saved);
            } else if (confirmation === "disapprove") {
              isSuccessful = await page.updateStatus(RevolvingFundStatuses.Disapproved);
            } else if (confirmation === "undoApprove" || confirmation === "undoDisapprove") {
              isSuccessful = await page.updateStatus(RevolvingFundStatuses.ForApproval);
            } else if (confirmation === "returnDraft") {
              isSuccessful = await page.updateStatus(RevolvingFundStatuses.Draft);
            } else if (confirmation.startsWith("uncancel")) {
              isSuccessful = await page.updateStatus(getUncancelStatus(confirmation));
            } else {
              isSuccessful = await page.updateStatus(RevolvingFundStatuses.Cancelled);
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

function getUncancelStatus(action: RevolvingFundConfirmationAction) {
  if (action === "uncancelForApproval") return RevolvingFundStatuses.ForApproval;
  if (action === "uncancelSaved") return RevolvingFundStatuses.Saved;
  if (action === "uncancelDisapproved") return RevolvingFundStatuses.Disapproved;
  return RevolvingFundStatuses.Draft;
}
