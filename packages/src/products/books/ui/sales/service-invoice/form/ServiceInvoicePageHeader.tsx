import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { ServiceInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/service-invoice/ServiceInvoiceConstants";
import type {
  ServiceInvoiceActionMode,
  ServiceInvoiceFormHeaderProps,
} from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";

export function ServiceInvoiceFormHeader({ mode, copyFromRecords, onCopyFrom, isCopyFromLoading, onPreview, onSaveDraft, onSubmit, values }: ServiceInvoiceFormHeaderProps) {
  const title =
    mode === "view"
      ? `View Service Invoice | ${values.transactionNo}`
      : mode === "edit"
        ? `Edit Service Invoice | ${values.transactionNo}`
        : "Add Service Invoice";

  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      eyebrow={values.referenceNo || "Service invoice"}
      title={title}
      description={
        mode === "view"
          ? "Review customer billing details, taxes, and service line entries."
          : "Complete customer details, billing references, taxes, and service entries before saving."
      }
      actionsClassName="items-center justify-start gap-2 sm:shrink-0 sm:justify-end [&>a]:shrink-0 [&>button]:shrink-0"
      actions={<ServiceInvoiceHeaderActions mode={mode} copyFromRecords={copyFromRecords} onCopyFrom={onCopyFrom} isCopyFromLoading={isCopyFromLoading} onPreview={onPreview} onSaveDraft={onSaveDraft} onSubmit={onSubmit} />}
    />
  );
}
function ServiceInvoiceHeaderActions({
  mode,
  copyFromRecords,
  onCopyFrom,
  isCopyFromLoading,
  onPreview,
  onSaveDraft,
  onSubmit,
}: {
  mode: ServiceInvoiceActionMode;
  copyFromRecords: ServiceInvoiceFormHeaderProps["copyFromRecords"];
  onCopyFrom: ServiceInvoiceFormHeaderProps["onCopyFrom"];
  isCopyFromLoading?: boolean;
  onPreview: () => void;
  onSaveDraft: () => void;
  onSubmit: () => void;
}) {
  const overflowItems = createOverflowItems(onSubmit, onSaveDraft);

  return (
    <>
      <Link href={ServiceInvoiceHref} className={moduleHeaderActionClassNames.secondary}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back
      </Link>
      <ReportPreviewAction onPreview={onPreview} />
      {mode === "view" ? null : (
        <>
          <TransactionCopyFromDropdown records={copyFromRecords} sources={["Service Quotation"]} isLoading={isCopyFromLoading} onApply={onCopyFrom} />
          <div className="flex lg:hidden">
            <ModuleActionMenu className="[&>button]:h-10 [&>button]:w-10" items={overflowItems} label="Service invoice actions" />
          </div>
          <div className="hidden items-center gap-2 lg:flex">
            <button type="button" onClick={onSaveDraft} className={moduleHeaderActionClassNames.secondary}>
              <Save className="h-4 w-4" aria-hidden="true" />
              Save As Draft
            </button>
            <button type="button" onClick={onSubmit} className={moduleHeaderActionClassNames.primary}>
              <Save className="h-4 w-4" aria-hidden="true" />
              Save
            </button>
          </div>
        </>
      )}
    </>
  );
}

function createOverflowItems(onSubmit: () => void, onSaveDraft: () => void): ModuleActionMenuItem[] {
  return [
    { icon: Save, label: "Save As Draft", onSelect: onSaveDraft, type: "button" },
    {
      icon: Save,
      label: "Save",
      onSelect: onSubmit,
      tone: "primary",
      type: "button",
    },
  ];
}
