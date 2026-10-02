"use client";

import Link from "next/link";
import { ArrowLeft, Ban, Edit3, FileText, Undo2 } from "lucide-react";
import {
  RevolvingFundConfirmationDialogCopy,
  RevolvingFundFormPageCopy,
  RevolvingFundLink,
  RevolvingFundStatuses,
  canEditRevolvingFund,
  getRevolvingFundEditLink,
  getRevolvingFundStatusDialogCopy,
} from "@/app/src/constants/modules/cash-disbursement/revolving-fund/RevolvingFundConstants";
import { getRevolvingFundUncancelStatus } from "@/app/src/data/modules/cash-disbursement/revolving-fund/RevolvingFundData";
import type { RevolvingFundActionHeaderProps } from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { ModuleActionButton } from "@/app/src/ui/shared/module/actions/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@/app/src/ui/shared/module/actions/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { ModuleStatusBadge } from "@/app/src/ui/shared/module/feedback/ModuleStatusBadge";
import { ReportPreviewAction } from "@/app/src/ui/shared/reports/Reports";

export function RevolvingFundActionHeader({
  confirmation,
  hasApprovalSetup,
  isApprovalActionPending = false,
  onConfirm,
  onConfirmationChange,
  onPreview,
  page,
}: RevolvingFundActionHeaderProps) {
  const transactionNo = page.record?.transactionNo ?? page.values.transactionNo;
  const isSaveAction = page.mode === "add";
  const statusDialogCopy =
    confirmation && confirmation !== "save" && confirmation !== "draft"
      ? getRevolvingFundStatusDialogCopy(
          confirmation,
          transactionNo,
          confirmation.startsWith("uncancel") ? getRevolvingFundUncancelStatus(confirmation) : undefined,
        )
      : null;
  const title =
    page.mode === "add" ? (
      RevolvingFundFormPageCopy.add.title
    ) : (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span>
          {RevolvingFundFormPageCopy[page.mode].title} | {transactionNo}
        </span>
        <ModuleStatusBadge status={page.values.status} />
      </span>
    );

  const dialogTitle =
    statusDialogCopy?.title ??
    (confirmation === "save" && !isSaveAction
      ? "Update Revolving Fund?"
      : confirmation
        ? RevolvingFundConfirmationDialogCopy[confirmation].title
        : "");
  const dialogDescription =
    statusDialogCopy?.description ??
    (confirmation === "save"
      ? isSaveAction
        ? `This will save and submit ${transactionNo}.`
        : `This will update ${transactionNo}.`
      : `This will save ${transactionNo} as draft.`);
  const dialogConfirmLabel =
    statusDialogCopy?.confirmLabel ??
    (confirmation === "save" && !isSaveAction
      ? "Update"
      : confirmation
        ? RevolvingFundConfirmationDialogCopy[confirmation].confirmLabel
        : "Confirm");

  return (
    <>
      <ModuleHeader
        variant="panel"
        title={title}
        titleAs="h1"
        description={RevolvingFundFormPageCopy[page.mode].description}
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
            {page.mode === "view" &&
            page.record &&
            (page.record.status === RevolvingFundStatuses.ForApproval ||
              page.record.status === RevolvingFundStatuses.Disapproved) ? (
              <ModuleActionButton
                variant="secondary"
                icon={Ban}
                label="Cancel"
                disabled={page.isSubmitting}
                onAction={() => onConfirmationChange("cancel")}
              />
            ) : null}
            {page.mode === "view" && (page.record?.status === RevolvingFundStatuses.ForApproval || page.record?.status === RevolvingFundStatuses.Disapproved) ? (
              <ModuleActionButton
                variant="secondary"
                icon={Undo2}
                label="Return to Draft"
                disabled={page.isSubmitting}
                onAction={() => onConfirmationChange("returnDraft")}
              />
            ) : null}
            {page.mode === "view" && page.record && canEditRevolvingFund(page.record.status) ? (
              <Link href={getRevolvingFundEditLink(page.record.id)} className={moduleHeaderActionClassNames.primary}>
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                Edit
              </Link>
            ) : null}
            {page.mode !== "view" ? (
              <ModuleActionButton
                disabled={page.isSubmitting}
                label={isSaveAction ? "Save" : "Update"}
                onAction={() => {
                  if (page.validate(RevolvingFundStatuses.ForApproval)) onConfirmationChange("save");
                }}
                menuItems={
                  page.mode === "add"
                    ? [
                        {
                          label: "Save As Draft",
                          onSelect: () => {
                            if (page.validate(RevolvingFundStatuses.Draft)) onConfirmationChange("draft");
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
          title={dialogTitle}
          description={dialogDescription}
          confirmLabel={dialogConfirmLabel}
          cancelLabel={statusDialogCopy ? "Keep Current Status" : "Cancel"}
          iconTone={statusDialogCopy?.iconTone ?? (confirmation === "save" ? (isSaveAction ? "save" : "update") : "save")}
          isPending={page.isSubmitting || isApprovalActionPending}
          pendingLabel={
            statusDialogCopy?.pendingLabel ??
            (isApprovalActionPending ? "Processing..." : confirmation === "save" && !isSaveAction ? "Updating..." : "Saving...")
          }
          tone={statusDialogCopy?.tone ?? "default"}
          onCancel={() => onConfirmationChange(null)}
          onConfirm={onConfirm}
        />
      ) : null}
    </>
  );
}
