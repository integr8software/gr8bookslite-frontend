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
} from "@/app/src/constants/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type {
  RevolvingFundReplenishmentActionPageState,
  RevolvingFundReplenishmentConfirmationAction,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { RevolvingFundReplenishmentActionHistory } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentActionHistory";
import { RevolvingFundReplenishmentStatusActions } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentStatusActions";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { AppCopyFromDropdown } from "@/app/src/ui/shared/transaction-setup/AppCopyFromDropdown";
import { ModuleActionButton } from "@/app/src/ui/shared/module/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@/app/src/ui/shared/module/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@/app/src/ui/shared/module/ModuleHeader";
import { ModuleStatusBadge } from "@/app/src/ui/shared/module/ModuleStatusBadge";
import { ReportPreviewAction } from "@/app/src/ui/shared/reports/Reports";

export function RevolvingFundReplenishmentActionHeader({
  onPreview,
  page,
}: {
  onPreview: () => void;
  page: RevolvingFundReplenishmentActionPageState;
}) {
  const [confirmation, setConfirmation] = useState<RevolvingFundReplenishmentConfirmationAction | null>(null);
  const transactionNo = page.record?.transactionNo ?? page.values.transactionNo;
  const isDraftEdit = page.mode === "edit" && page.record?.status === RevolvingFundReplenishmentStatuses.Draft;
  const isSaveAction = page.mode === "add" || isDraftEdit;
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
            : "Prepare revolving fund voucher entries for fund replenishment."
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
                lockedPartyName={page.values.partyName}
                records={page.copyFromRecords}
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
                <RevolvingFundReplenishmentStatusActions record={page.record} onRequestConfirmation={setConfirmation} />
                {canEditRevolvingFundReplenishment(page.record.status) ? (
                  <Link href={getRevolvingFundReplenishmentEditLink(page.record.id)} className={moduleHeaderActionClassNames.primary}>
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
            confirmation === "save" && !isSaveAction
              ? "Update Revolving Fund Replenishment?"
              : RevolvingFundReplenishmentConfirmationDialogTitles[confirmation]
          }
          description={
            confirmation === "save"
              ? !isSaveAction
                ? `This will update ${transactionNo}.`
                : `This will save and submit ${transactionNo}.`
              : confirmation === "draft"
                ? `This will save ${transactionNo} as draft.`
                : confirmation === "approve"
                  ? `This will approve ${transactionNo}.`
                  : confirmation === "disapprove"
                    ? `This will mark ${transactionNo} as disapproved.`
                    : `This will mark ${transactionNo} as cancelled.`
          }
          confirmLabel={
            confirmation === "save" && !isSaveAction ? "Update" : RevolvingFundReplenishmentConfirmationDialogConfirmLabels[confirmation]
          }
          cancelLabel="Cancel"
          iconTone={confirmation === "save" ? (isSaveAction ? "save" : "update") : confirmation === "draft" ? "save" : undefined}
          isPending={page.isSubmitting}
          pendingLabel={confirmation === "save" && !isSaveAction ? "Updating..." : "Saving..."}
          tone={
            confirmation === "approve"
              ? "success"
              : confirmation === "disapprove"
                ? "danger"
                : confirmation === "cancel"
                  ? "warning"
                  : "default"
          }
          onCancel={() => setConfirmation(null)}
          onConfirm={async () => {
            let isSuccessful = false;

            if (confirmation === "save") {
              isSuccessful = await page.save(RevolvingFundReplenishmentStatuses.ForApproval);
            } else if (confirmation === "draft") {
              isSuccessful = await page.save(RevolvingFundReplenishmentStatuses.Draft);
            } else if (confirmation === "approve") {
              isSuccessful = await page.updateStatus(RevolvingFundReplenishmentStatuses.Posted);
            } else if (confirmation === "disapprove") {
              isSuccessful = await page.updateStatus(RevolvingFundReplenishmentStatuses.Disapproved);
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
