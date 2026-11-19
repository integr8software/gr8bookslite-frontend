import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Edit3 } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";

type ModuleTransactionViewActionsProps = {
  backHref: string;
  backAction?: () => void;
  backDisabled?: boolean;
  editHref?: string;
  onBack?: () => void;
  onPreview?: () => void;
  previewAction?: ReactNode;
  children?: ReactNode;
};

export function ModuleTransactionViewActions({
  backHref,
  backAction,
  backDisabled,
  editHref,
  onBack,
  onPreview,
  previewAction,
  children,
}: ModuleTransactionViewActionsProps) {
  return (
    <>
      <Link
        href={backHref}
        className={moduleHeaderActionClassNames.secondary}
        aria-disabled={Boolean(backDisabled)}
        tabIndex={backDisabled ? -1 : 0}
        onClick={(event) => {
          if (backDisabled || backAction) event.preventDefault();
          if (!backDisabled) (backAction ?? onBack)?.();
        }}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back
      </Link>
      {previewAction ?? (onPreview ? <ReportPreviewAction onPreview={onPreview} /> : null)}
      {children}
      {editHref ? (
        <Link href={editHref} className={moduleHeaderActionClassNames.primary}>
          <Edit3 className="h-4 w-4" aria-hidden="true" />
          Edit
        </Link>
      ) : null}
    </>
  );
}
