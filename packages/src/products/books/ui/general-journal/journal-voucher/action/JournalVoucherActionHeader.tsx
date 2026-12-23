import Link from "next/link";
import { ArrowLeft, Ban } from "lucide-react";
import { useApprovalSubmissionPreview } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import {
  JournalVoucherActionCopy,
  JournalVoucherHref,
  canEditJournalVoucherStatus,
} from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { JournalVoucherCopySources, formatCopyFromAmount } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherCopyFromData";
import { FundSettlementCopySource } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundDocumentCopyFromData";
import type { useJournalVoucherFormPage } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherFormPage";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { ModuleTransactionViewActions } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionViewActions";
import { useState } from "react";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

type JournalVoucherActionHeaderProps = {
  onPreview?: () => void;
  page: ReturnType<typeof useJournalVoucherFormPage>;
};

export function JournalVoucherActionHeader({
  onPreview,
  page,
}: JournalVoucherActionHeaderProps) {
  const pendingSaveStatus = page.saveConfirmation?.status ?? null;
  const { message: approvalMessage, completesOnSave } = useApprovalSubmissionPreview({
    moduleCode: "JV", amount: page.totals.totalDebit, enabled: pendingSaveStatus === "For Approval", documentLabel: "journal voucher", completedVerb: "post",
  });
  const [releaseChoice, setReleaseChoice] = useState<(typeof page.copyFromRecords)[number] | null>(null);
  const [selectedReleaseKey, setSelectedReleaseKey] = useState("");
  const copy = JournalVoucherActionCopy[page.mode];
  const transactionLabel =
    page.existingRecord?.transactionNo ||
    page.values.transactionNo ||
    "Journal voucher";
  const title =
    page.mode === "view"
      ? page.existingRecord?.transactionNo
        ? `View Journal Voucher | ${page.existingRecord.transactionNo}`
        : copy.title
      : page.mode === "edit"
        ? page.existingRecord?.transactionNo
          ? `Edit Journal Voucher | ${page.existingRecord.transactionNo}`
          : copy.title
        : copy.title;

  return (
    <>
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={title}
      description={copy.description}
      eyebrow={transactionLabel}
      actionsClassName="items-center justify-end gap-2"
      actions={
        <>
          {page.mode === "view" ? (
            <ModuleTransactionViewActions
              backHref={JournalVoucherHref}
              onBack={page.saveDraft}
              onPreview={onPreview}
              editHref={page.existingRecord && canEditJournalVoucherStatus(page.existingRecord.status)
                ? `${JournalVoucherHref}/edit/${page.existingRecord.id}`
                : undefined}
            />
          ) : (
            <>
              <Link
                href={JournalVoucherHref}
                className={moduleHeaderActionClassNames.secondary}
                onClick={page.saveDraft}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Link>
              {!page.isReadonly ? (
                <ModuleDraftDiscardAction
                  hasChanges={page.hasDiscardableChanges}
                  href={JournalVoucherHref}
                  mode={page.mode}
                  onDiscard={page.discardDraft}
                />
              ) : null}
              {onPreview ? <ReportPreviewAction onPreview={onPreview} /> : null}
            </>
          )}
          {!page.isReadonly && page.mode !== "view" ? (
            <>
              {/* One Copy From menu: Cash Advance Liquidation and Count Sheet Settlement display differently per source. */}
              <TransactionCopyFromDropdown
                density="compact"
                isLoading={page.isCopyFromLoading || page.fundCopyFrom.isLoading}
                records={[...page.copyFromRecords, ...page.countSheetCopyRecords]}
                selectionMode="single"
                sources={[...JournalVoucherCopySources, FundSettlementCopySource]}
                sourceDisplay={{
                  [JournalVoucherCopySources[0]]: {
                    columnLabels: { sourceNo: "Cash Advance No.", documentDate: "Release Date", amount: "Total Released Amount" },
                    displayMode: "cash-advance-disbursement",
                  },
                }}
                targetLabel="Journal Voucher"
                onSourceOpen={(source) => (source === FundSettlementCopySource ? page.fundCopyFrom.open(source) : page.refreshCopyFromRecords())}
                onApply={async (recordIds, source) => {
                  if (source === FundSettlementCopySource) {
                    page.copyFromCountSheet(recordIds);
                    return;
                  }
                  const mode = await page.getCopyFromReleaseMode();
                  if (!mode) return;
                  if (mode === "COMBINED") {
                    await page.copyFromPaymentVouchers(recordIds);
                    return;
                  }
                  const record = page.copyFromRecords.find((item) => item.id === recordIds[0]);
                  const releases = record?.releaseSources.filter((source) => source.availableAmount > 0) ?? [];
                  if (releases.length === 1) {
                    await page.copyFromPaymentVouchers([`${releases[0].source}:${releases[0].voucherId}`]);
                  } else if (record && releases.length > 1) {
                    setReleaseChoice(record);
                    setSelectedReleaseKey(`${releases[0].source}:${releases[0].voucherId}`);
                  }
                }}
              />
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
              <ModuleActionButton
                disabled={page.isMutating}
                label={page.mode === "edit" ? "Update" : "Save"}
                onAction={() => page.requestSave("For Approval")}
                menuItems={page.mode === "add" || page.values.status === "Draft" ? [{
                  label: page.mode === "edit" ? "Update As Draft" : "Save As Draft",
                  onSelect: () => page.requestSave("Draft"),
                }] : []}
              />
            </>
          ) : null}
        </>
      }
    />
    <AppDialog
      isOpen={releaseChoice !== null}
      title="Choose a Cash Advance release"
      description={`${releaseChoice?.sourceNo ?? "Cash Advance"} requires a separate Journal Voucher for each release.`}
      confirmLabel="Copy release"
      iconTone="question"
      isConfirmDisabled={!selectedReleaseKey}
      content={<fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">Available CV and DV releases</legend>
        {releaseChoice?.releaseSources.filter((source) => source.availableAmount > 0).map((source) => {
          const key = `${source.source}:${source.voucherId}`;
          return <label key={key} className="flex items-center gap-3 border border-darknavy/15 p-3 text-sm">
            <input type="radio" name="cash-advance-release" value={key} checked={selectedReleaseKey === key} onChange={() => setSelectedReleaseKey(key)} />
            <span className="flex-1">{source.source} {source.voucherNo}</span>
            <span className="tabular-nums">PHP {formatCopyFromAmount(source.availableAmount)}</span>
          </label>;
        })}
      </fieldset>}
      onCancel={() => setReleaseChoice(null)}
      onConfirm={async () => {
        if (selectedReleaseKey) await page.copyFromPaymentVouchers([selectedReleaseKey]);
        setReleaseChoice(null);
      }}
    />
    <AppDialog
      isOpen={pendingSaveStatus !== null}
      isPending={page.isMutating}
      title={pendingSaveStatus === "Draft" ? "Save Journal Voucher as Draft?" : page.hasApprovalSetup ? "Submit Journal Voucher for Approval?" : page.mode === "edit" ? "Update Journal Voucher?" : "Save Journal Voucher?"}
      description={pendingSaveStatus === "Draft" ? "This will save the voucher as a draft." : approvalMessage ?? (page.hasApprovalSetup ? "This will submit the voucher for approval." : "This will save and post the voucher.")}
      confirmLabel={pendingSaveStatus === "Draft" ? "Save as Draft" : page.hasApprovalSetup ? "Submit for Approval" : page.mode === "edit" ? "Update" : "Save"}
      iconTone={pendingSaveStatus === "For Approval" && page.mode === "edit" ? "update" : "save"}
      onCancel={page.cancelSaveConfirmation}
      onConfirm={async () => {
        if (page.saveConfirmation) await page.saveVoucher(page.saveConfirmation.status, page.saveConfirmation.nextDocumentHref, completesOnSave);
      }}
      secondaryAction={completesOnSave ? {
        label: "Save and Approve",
        onClick: async () => {
          if (page.saveConfirmation) await page.saveVoucher(page.saveConfirmation.status, page.saveConfirmation.nextDocumentHref);
        },
      } : undefined}
    />
    </>
  );
}
