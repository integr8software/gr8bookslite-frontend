"use client";

import Link from "next/link";
import { ArrowLeft, Ban, Save } from "lucide-react";
import {
  BeginningBalanceUploaderLink,
  getBeginningBalanceUploaderEditLink,
} from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import type { useBeginningBalanceUploaderActionPage } from "@gr8books/frontend/products/books/hooks/other-transactions/beginning-balance-uploader/useBeginningBalanceUploaderActionPage";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";

export function BeginningBalanceUploaderActionHeader({
  onPreview,
  page,
}: {
  onPreview: () => void;
  page: ReturnType<typeof useBeginningBalanceUploaderActionPage>;
}) {
  const transactionNo =
    page.record?.transactionNumber || page.values.transactionNumber || "Beginning Balance";

  const title =
    page.mode === "view"
      ? page.record?.transactionNumber
        ? `View Beginning Balance | ${page.record.transactionNumber}`
        : "View Beginning Balance"
      : page.mode === "edit"
        ? page.record?.transactionNumber
          ? `Edit Beginning Balance | ${page.record.transactionNumber}`
          : "Edit Beginning Balance"
        : "Create New Beginning Balance";

  const description =
    page.mode === "view"
      ? "Review opening accounting balances, schedules, and ledger lines."
      : page.mode === "edit"
        ? "Update opening ledger balances and supporting details."
        : "Record opening balance accounting entries and subledger details.";

  return (
    <>
      <ModuleHeader
        variant="panel"
        title={title}
        titleAs="h1"
        description={description}
        eyebrow={transactionNo}
        actionsClassName="items-center gap-1"
        actions={
          <>
            <Link
              href={BeginningBalanceUploaderLink}
              className={moduleHeaderActionClassNames.secondary}
              onClick={page.saveDraft}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>

            {onPreview ? <ReportPreviewAction onPreview={onPreview} /> : null}

            {page.mode === "view" && page.record ? (
              <Link
                href={getBeginningBalanceUploaderEditLink(page.record.id)}
                className={moduleHeaderActionClassNames.primary}
              >
                Edit
              </Link>
            ) : null}

            {!page.isReadonly && page.mode !== "view" ? (
              <>
                {page.mode === "edit" ? (
                  <button
                    type="button"
                    className={moduleHeaderActionClassNames.danger}
                    onClick={() => page.setIsCancelDialogOpen(true)}
                  >
                    <Ban className="h-4 w-4" aria-hidden="true" />
                    Cancel
                  </button>
                ) : null}

                <button
                  type="button"
                  className={moduleHeaderActionClassNames.primary}
                  disabled={page.isMutating}
                  onClick={page.handleSaveClick}
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save
                </button>
              </>
            ) : null}
          </>
        }
      />

      <AppDialog
        isOpen={page.isSaveDialogOpen}
        isPending={page.isMutating}
        title="Save beginning balance uploader?"
        description="Are you sure you want to save?"
        confirmLabel="Save"
        iconTone="save"
        tone="default"
        onCancel={page.handleCancelSave}
        onConfirm={page.handleConfirmSave}
      />

      <AppDialog
        isOpen={page.isCancelDialogOpen}
        isPending={page.isMutating}
        title="Cancel beginning balance uploader?"
        description={`This will change ${transactionNo} status to Cancelled.`}
        confirmLabel="Cancel Beginning Balance"
        tone="danger"
        onCancel={() => page.setIsCancelDialogOpen(false)}
        onConfirm={page.handleConfirmCancel}
      />
    </>
  );
}
