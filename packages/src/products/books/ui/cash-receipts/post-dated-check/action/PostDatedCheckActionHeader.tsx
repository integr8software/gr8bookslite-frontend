import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { PostDatedCheckHref } from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";

export function PostDatedCheckActionHeader({
  title,
  isReadonly,
  copyFromRecords,
  copyFromSources,
  isSaving,
  onCopyFrom,
  onSave,
}: {
  title: string;
  isReadonly: boolean;
  copyFromRecords: AppCopyFromRecord[];
  copyFromSources: string[];
  isSaving: boolean;
  onCopyFrom: (recordIds: string[]) => void;
  onSave: () => void;
}) {
  return (
    <ModuleHeader
      variant="panel"
      title={title}
      description="Record a party and its post-dated checks."
      actions={
        <>
          <Link href={PostDatedCheckHref} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Registry
          </Link>
          {!isReadonly ? <TransactionCopyFromDropdown records={copyFromRecords} sources={copyFromSources} onApply={onCopyFrom} /> : null}
          {!isReadonly ? (
            <button className={moduleHeaderActionClassNames.primary} disabled={isSaving} type="button" onClick={onSave}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {isSaving ? "Saving..." : "Save Registry"}
            </button>
          ) : null}
        </>
      }
    />
  );
}
