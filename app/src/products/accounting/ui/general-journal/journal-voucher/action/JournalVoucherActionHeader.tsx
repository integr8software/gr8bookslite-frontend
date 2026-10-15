import Link from "next/link";
import { ArrowLeft, Ban, Save } from "lucide-react";
import {
  JournalVoucherActionCopy,
  JournalVoucherHref,
} from "@/app/src/products/accounting/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { JournalVoucherCopySources } from "@/app/src/products/accounting/data/general-journal/journal-voucher/JournalVoucherCopyFromData";
import type { useJournalVoucherFormPage } from "@/app/src/products/accounting/hooks/general-journal/journal-voucher/useJournalVoucherFormPage";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@/app/src/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@/app/src/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@/app/src/products/accounting/ui/transactions/copy-from/TransactionCopyFromDropdown";

type JournalVoucherActionHeaderProps = {
  onPreview?: () => void;
  page: ReturnType<typeof useJournalVoucherFormPage>;
};

export function JournalVoucherActionHeader({
  onPreview,
  page,
}: JournalVoucherActionHeaderProps) {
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
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={title}
      description={copy.description}
      eyebrow={transactionLabel}
      actionsClassName="items-center gap-1"
      actions={
        <>
          <Link
            href={JournalVoucherHref}
            className={moduleHeaderActionClassNames.secondary}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
          {onPreview ? <ReportPreviewAction onPreview={onPreview} /> : null}
          {page.mode === "view" && page.existingRecord ? (
            <Link
              href={`${JournalVoucherHref}/edit/${page.existingRecord.id}`}
              className={moduleHeaderActionClassNames.primary}
            >
              Edit
            </Link>
          ) : null}
          {!page.isReadonly && page.mode !== "view" ? (
            <>
              <TransactionCopyFromDropdown
                isLoading={page.isCopyFromLoading}
                records={page.copyFromRecords}
                selectionMode="single"
                sources={JournalVoucherCopySources}
                onApply={page.copyFromPaymentVouchers}
                onRefresh={page.refreshCopyFromRecords}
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
              <button
                type="submit"
                className={moduleHeaderActionClassNames.primary}
                disabled={page.isMutating}
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Save
              </button>
            </>
          ) : null}
        </>
      }
    />
  );
}
