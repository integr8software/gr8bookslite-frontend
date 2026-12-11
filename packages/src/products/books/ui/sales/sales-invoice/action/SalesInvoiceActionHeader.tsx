import Link from "next/link";
import { ArrowLeft, Save, X } from "lucide-react";
import {
  SalesInvoiceHref,
  SalesInvoiceTitle,
} from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import type {
  SalesInvoiceActionHeaderProps,
} from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/collection-receipt/CollectionReceiptConstants";

export function SalesInvoiceActionHeader({
  copyFromRecords,
  mode,
  recordId,
  onCopyFromDeliveryReceipt,
  onPreview,
  onSaveDraft,
  onSubmit,
  values,
}: SalesInvoiceActionHeaderProps) {
  const title =
    mode === "view"
      ? `View ${SalesInvoiceTitle} | ${values.transNo}`
      : mode === "edit"
        ? `Edit ${SalesInvoiceTitle} | ${values.transNo}`
        : `Add ${SalesInvoiceTitle}`;

  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      eyebrow={values.referenceNo || SalesInvoiceTitle}
      title={title}
      description={
        mode === "view"
          ? "Review sales invoice customer, document, and item details."
          : "Complete the sales invoice header and item entries on one page before saving."
      }
      actionsClassName="items-center gap-1"
      actions={
        <>
          <Link href={SalesInvoiceHref} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
          <ReportPreviewAction onPreview={onPreview} />
          {mode === "view" && values.status === "Posted" ? (
            <Link
              href={`${CollectionReceiptHref}/add?source=sales-invoice&sourceNo=${encodeURIComponent(values.transNo)}&sourceId=${encodeURIComponent(recordId ?? "")}`}
              className={moduleHeaderActionClassNames.secondary}
            >
              Create Collection Receipt
            </Link>
          ) : null}
          {mode === "view" ? null : (
            <>
              <TransactionCopyFromDropdown
                records={copyFromRecords}
                sources={["Delivery Receipt"]}
                onApply={onCopyFromDeliveryReceipt}
              />
              <Link href={SalesInvoiceHref} className={moduleHeaderActionClassNames.secondary}>
                <X className="h-4 w-4" aria-hidden="true" />
                Cancel
              </Link>
              <button type="button" onClick={onSaveDraft} className={moduleHeaderActionClassNames.secondary}>
                <Save className="h-4 w-4" aria-hidden="true" />
                Save As Draft
              </button>
              <button
                type="button"
                onClick={onSubmit}
                className={moduleHeaderActionClassNames.primary}
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Save
              </button>
            </>
          )}
        </>
      }
    />
  );
}
