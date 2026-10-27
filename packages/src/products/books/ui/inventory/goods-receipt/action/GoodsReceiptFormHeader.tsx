import Link from "next/link";
import { ArrowLeft, Save, X } from "lucide-react";
import { GoodsReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/goods-receipt/GoodsReceiptConstants";
import type {
  GoodsReceiptActionMode,
  GoodsReceiptFormValues,
} from "@gr8books/frontend/products/books/types/inventory/goods-receipt/GoodsReceiptTypes";
import {
  ModuleActionMenu,
  type ModuleActionMenuItem,
} from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";

type GoodsReceiptFormHeaderProps = {
  copyFromRecords: AppCopyFromRecord[];
  mode: GoodsReceiptActionMode;
  onCopyFromSource: (recordIds: string[]) => void;
  onPreview: () => void;
  values: GoodsReceiptFormValues;
  onSubmit: () => void;
};

export function GoodsReceiptFormHeader({
  copyFromRecords,
  mode,
  onCopyFromSource,
  onPreview,
  onSubmit,
  values,
}: GoodsReceiptFormHeaderProps) {
  const title =
    mode === "view"
      ? `View Goods Receipt | ${values.transactionNo}`
      : mode === "edit"
        ? `Edit Goods Receipt | ${values.transactionNo}`
        : "Add Goods Receipt";

  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      eyebrow={values.transactionType || "Goods Receipt"}
      title={title}
      description={
        mode === "view"
          ? "Review transaction, warehouse, references, and received item entries."
          : "Complete transaction, warehouse, Party Code, references, and received item entries before saving."
      }
      actionsClassName="items-center justify-start gap-2 sm:shrink-0 sm:justify-end [&>a]:shrink-0 [&>button]:shrink-0"
      actions={
        <GoodsReceiptHeaderActions
          copyFromRecords={copyFromRecords}
          mode={mode}
          onCopyFromSource={onCopyFromSource}
          onPreview={onPreview}
          onSubmit={onSubmit}
        />
      }
    />
  );
}

function GoodsReceiptHeaderActions({
  copyFromRecords,
  mode,
  onCopyFromSource,
  onPreview,
  onSubmit,
}: {
  copyFromRecords: AppCopyFromRecord[];
  mode: GoodsReceiptActionMode;
  onCopyFromSource: (recordIds: string[]) => void;
  onPreview: () => void;
  onSubmit: () => void;
}) {
  const overflowItems = createOverflowItems(onSubmit);

  return (
    <>
      <Link href={GoodsReceiptHref} className={moduleHeaderActionClassNames.secondary}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back
      </Link>
      <ReportPreviewAction onPreview={onPreview} />
      {mode === "view" ? null : (
        <>
          <TransactionCopyFromDropdown
            records={copyFromRecords}
            sources={["Goods Issue", "Sales Invoice", "Inventory Count"]}
            onApply={onCopyFromSource}
          />
          <div className="flex lg:hidden">
            <ModuleActionMenu
              className="[&>button]:h-10 [&>button]:w-10"
              items={overflowItems}
              label="Goods Receipt actions"
            />
          </div>
          <div className="hidden items-center gap-2 lg:flex">
            <Link href={GoodsReceiptHref} className={moduleHeaderActionClassNames.secondary}>
              <X className="h-4 w-4" aria-hidden="true" />
              Cancel
            </Link>
            <button
              type="button"
              onClick={onSubmit}
              className={moduleHeaderActionClassNames.primary}
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Save
            </button>
          </div>
        </>
      )}
    </>
  );
}

function createOverflowItems(onSubmit: () => void): ModuleActionMenuItem[] {
  return [
    { href: GoodsReceiptHref, icon: X, label: "Cancel", type: "link" },
    {
      icon: Save,
      label: "Save",
      onSelect: onSubmit,
      tone: "primary",
      type: "button",
    },
  ];
}
