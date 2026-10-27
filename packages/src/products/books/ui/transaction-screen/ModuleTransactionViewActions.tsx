import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";

type ModuleTransactionViewActionsProps = {
  backHref: string;
  editHref?: string;
  onBack?: () => void;
  onPreview?: () => void;
  previewAction?: ReactNode;
  children?: ReactNode;
};

export function ModuleTransactionViewActions({
  backHref,
  editHref,
  onBack,
  onPreview,
  previewAction,
  children,
}: ModuleTransactionViewActionsProps) {
  return (
    <>
      <Link href={backHref} className={moduleHeaderActionClassNames.secondary} onClick={onBack}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back
      </Link>
      {previewAction ?? (onPreview ? <ReportPreviewAction onPreview={onPreview} /> : null)}
      {children}
      {editHref ? (
        <Link href={editHref} className={moduleHeaderActionClassNames.primary}>
          <Save className="h-4 w-4" aria-hidden="true" />
          Edit
        </Link>
      ) : null}
    </>
  );
}
