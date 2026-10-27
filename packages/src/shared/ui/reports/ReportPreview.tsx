"use client";

import type { ReactNode } from "react";
import { FileText, Printer } from "lucide-react";
import type { VoucherReportPreviewFormat } from "@gr8books/frontend/shared/types/reports/ReportTypes";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";

type ReportPreviewActionProps = {
  label?: string;
  onPreview: () => void;
};

export function ReportPreviewAction({ label = "Preview", onPreview }: ReportPreviewActionProps) {
  return (
    <button type="button" onClick={onPreview} className={moduleHeaderActionClassNames.secondary}>
      <FileText className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}

type VoucherReportPreviewActionProps = {
  onPreview: (format: VoucherReportPreviewFormat) => void;
};

export function VoucherReportPreviewAction({ onPreview }: VoucherReportPreviewActionProps) {
  return (
    <ModuleActionButton
      icon={FileText}
      label="Preview"
      menuLabel="Open preview options"
      variant="secondary"
      onAction={() => onPreview("standard")}
      menuItems={[
        { label: "Summary", onSelect: () => onPreview("summary") },
        { label: "2306", onSelect: () => onPreview("2306") },
        { label: "2307", onSelect: () => onPreview("2307") },
      ]}
    />
  );
}

type ReportGeneratePdfActionProps = {
  label?: string;
  onGeneratePdf: () => void;
};

export function ReportGeneratePdfAction({ label = "Print", onGeneratePdf }: ReportGeneratePdfActionProps) {
  return (
    <button type="button" onClick={onGeneratePdf} className={moduleHeaderActionClassNames.secondary}>
      <Printer className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}

type ReportPreviewDrawerProps = {
  children: ReactNode;
  className?: string;
  description?: ReactNode;
  eyebrow?: ReactNode;
  isOpen: boolean;
  maxWidthClassName?: string;
  onClose: () => void;
  onGeneratePdf?: () => void;
  printLabel?: string;
  title?: ReactNode;
};

export function ReportPreviewDrawer({
  children,
  className,
  description = "Review the printable report layout.",
  eyebrow = "Report",
  isOpen,
  maxWidthClassName = "max-w-6xl",
  onClose,
  onGeneratePdf,
  printLabel,
  title = "Print Preview",
}: ReportPreviewDrawerProps) {
  return (
    <ModuleDrawer
      className={className}
      contentClassName="bg-slate-100/80"
      isOpen={isOpen}
      eyebrow={eyebrow}
      title={title}
      description={description}
      maxWidthClassName={maxWidthClassName}
      onClose={onClose}
      position="bottom"
      showCloseButton
      actions={onGeneratePdf ? <ReportGeneratePdfAction label={printLabel} onGeneratePdf={onGeneratePdf} /> : null}
    >
      <div className="min-w-0 overflow-x-auto p-3 sm:p-5 lg:p-8">
        <div className="mx-auto w-fit min-w-full">{children}</div>
      </div>
    </ModuleDrawer>
  );
}
