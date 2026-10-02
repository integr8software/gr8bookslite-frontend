"use client";

import Link from "next/link";
import { ArrowLeft, Ban, Edit3, FileText, Undo2 } from "lucide-react";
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
import { RevolvingFundReplenishmentStatusActions } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentStatusActions";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { AppCopyFromDropdown } from "@/app/src/ui/shared/transaction-setup/AppCopyFromDropdown";
import { ModuleActionButton } from "@/app/src/ui/shared/module/actions/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@/app/src/ui/shared/module/actions/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { ModuleStatusBadge } from "@/app/src/ui/shared/module/feedback/ModuleStatusBadge";
import { ReportPreviewAction } from "@/app/src/ui/shared/reports/Reports";

export function RevolvingFundReplenishmentActionHeader({
  confirmation,
  hasApprovalSetup,
  isApprovalActionPending = false,
  onConfirm,
  onConfirmationChange,
  onPreview,
  page,
}: {
  confirmation: RevolvingFundReplenishmentConfirmationAction | null;
  hasApprovalSetup: boolean;
  isApprovalActionPending?: boolean;
  onConfirm: () => Promise<void>;
  onConfirmationChange: (action: RevolvingFundReplenishmentConfirmationAction | null) => void;
  onPreview: () => void;
  page: RevolvingFundReplenishmentActionPageState;
}) {
  const transactionNo = page.record?.transactionNo ?? page.values.transactionNo;
  const isSaveAction = page.mode === "add";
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
        eyebrow={
          <>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement document
          </>
        }
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            <Link href={RevolvingFundReplenishmentLink} className={moduleHeaderActionClassNames.secondary} onClick={page.saveDraft}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
            {page.mode === "view" &&
            page.record &&
            (page.record.status === RevolvingFundReplenishmentStatuses.ForApproval ||
              page.record.status === RevolvingFundReplenishmentStatuses.Disapproved) ? (
              <ModuleActionButton
                variant="secondary"
                icon={Ban}
                label="Cancel"
                disabled={page.isSubmitting}
                onAction={() => onConfirmationChange("cancel")}
              />
            ) : null}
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
                  onRequestConfirmation={onConfirmationChange}
                />
              </>
            ) : null}
            {page.mode === "view" && (page.record?.status === RevolvingFundReplenishmentStatuses.ForApproval || page.record?.status === RevolvingFundReplenishmentStatuses.Disapproved) ? (
              <ModuleActionButton
                variant="secondary"
                icon={Undo2}
                label="Return to Draft"
                disabled={page.isSubmitting}
                onAction={() => onConfirmationChange("returnDraft")}
              />
            ) : null}
            {page.mode !== "view" ? (
              <ModuleActionButton
                disabled={page.isSubmitting || (page.mode === "edit" && page.isLoading)}
                label={isSaveAction ? "Save" : "Update"}
                onAction={() => {
                  if (page.validate(RevolvingFundReplenishmentStatuses.ForApproval)) onConfirmationChange("save");
                }}
                menuItems={
                  page.mode === "add"
                    ? [
                        {
                          label: "Save As Draft",
                          onSelect: () => {
                            if (page.validate(RevolvingFundReplenishmentStatuses.Draft)) onConfirmationChange("draft");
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
          isPending={page.isSubmitting || isApprovalActionPending}
          pendingLabel={statusDialogCopy?.pendingLabel ?? (isApprovalActionPending ? "Processing..." : confirmation === "save" && !isSaveAction ? "Updating..." : "Saving...")}
          tone={statusDialogCopy?.tone ?? "default"}
          onCancel={() => onConfirmationChange(null)}
          onConfirm={onConfirm}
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
