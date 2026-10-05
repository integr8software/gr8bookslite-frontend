import Link from "next/link";
import { ArrowLeft, FileText, Trash2 } from "lucide-react";
import {
  PurchaseRequestFormPageCopy,
  PurchaseRequestHref,
} from "@/app/src/constants/modules/purchasing/purchase-request/PurchaseRequestConstants";
import { PurchaseRequestMaterialPlanRecords } from "@/app/src/data/modules/purchasing/purchase-request/PurchaseRequestData";
import type {
  PurchaseRequestFormMode,
  PurchaseRequestFormValues,
} from "@/app/src/types/modules/purchasing/purchase-request/PurchaseRequestTypes";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { ReportPreviewAction } from "@/app/src/ui/shared/reports/Reports";
import { AppCopyFromDropdown } from "@/app/src/ui/shared/transaction-setup/AppCopyFromDropdown";
import { ModuleActionButton } from "@/app/src/ui/shared/module/actions/ModuleActionButton";
import { ModuleTransactionViewActions } from "@/app/src/ui/shared/module/transaction-layout/ModuleTransactionViewActions";

type PurchaseRequestFormHeaderProps = {
  existingRequestId?: string;
  isSubmitting?: boolean;
  mode: PurchaseRequestFormMode;
  values: PurchaseRequestFormValues;
  onCopyFromSource: (recordIds: string[]) => void;
  onPreview: () => void;
  onSubmit: () => void;
  onSaveAsDraft: () => void;
  onDiscardDraft: () => void;
};

export function PurchaseRequestFormHeader({
  existingRequestId,
  isSubmitting = false,
  mode,
  onCopyFromSource,
  onPreview,
  onSubmit,
  onSaveAsDraft,
  onDiscardDraft,
  values,
}: PurchaseRequestFormHeaderProps) {
  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={getTitle(mode, values.transNo)}
      description={PurchaseRequestFormPageCopy[mode].description}
      eyebrow={
        <>
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          Purchasing document
        </>
      }
      actions={
        <>
          {mode === "view" ? (
            <ModuleTransactionViewActions
              backHref={PurchaseRequestHref}
              onPreview={onPreview}
              editHref={`${PurchaseRequestHref}/edit/${existingRequestId ?? ""}`}
            >
              {values.status === "Draft" ? (
                <button type="button" onClick={onDiscardDraft} className={moduleHeaderActionClassNames.danger}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Discard Draft
                </button>
              ) : null}
            </ModuleTransactionViewActions>
          ) : (
            <>
              <Link href={PurchaseRequestHref} className={moduleHeaderActionClassNames.secondary}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Link>
              <ReportPreviewAction onPreview={onPreview} />
              {mode === "edit" && values.status === "Draft" ? (
                <button type="button" onClick={onDiscardDraft} className={moduleHeaderActionClassNames.danger}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Discard Draft
                </button>
              ) : null}
              <AppCopyFromDropdown
                records={PurchaseRequestMaterialPlanRecords}
                sources={["Material Plan", "Sales Order"]}
                onApply={onCopyFromSource}
              />
              <ModuleActionButton
                disabled={isSubmitting}
                label={isSubmitting ? "Saving..." : "Save"}
                onAction={onSubmit}
                menuItems={[{ label: "Save as Draft", onSelect: onSaveAsDraft }]}
              />
            </>
          )}
        </>
      }
    />
  );
}

function getTitle(mode: PurchaseRequestFormMode, transNo: string) {
  if (mode === "add") return PurchaseRequestFormPageCopy.add.title;
  if (mode === "edit") return `${PurchaseRequestFormPageCopy.edit.title} | ${transNo}`;

  return `${PurchaseRequestFormPageCopy.view.title} | ${transNo}`;
}
