"use client";

import { ReceiptText } from "lucide-react";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { ProvisionalReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/provisional-receipt/ProvisionalReceiptConstants";
import { ModuleTransactionTracker, type ModuleTransactionTrackerStep } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

type ReceiptCode = "CR" | "OR" | "AR" | "PVR";

const receiptOptions: Array<{ code: ReceiptCode; label: string; href: string }> = [
  { code: "CR", label: "Collection Receipt", href: CollectionReceiptHref },
  { code: "OR", label: "Official Receipt", href: OfficialReceiptHref },
  { code: "AR", label: "Acknowledgement Receipt", href: AcknowledgementReceiptHref },
  { code: "PVR", label: "Provisional Receipt", href: ProvisionalReceiptHref },
];

export function ReceiptModuleWorkflowTracker({
  code,
  label,
  receiptNo,
  recordId,
  baseHref,
  sourceSteps = [],
}: {
  code: ReceiptCode;
  label: string;
  receiptNo?: string;
  recordId?: string;
  baseHref: string;
  sourceSteps?: ModuleTransactionTrackerStep[];
}) {
  // A receipt with no source document is not part of a process: show no flow.
  if (!sourceSteps.length) return null;
  return (
    <ModuleTransactionTracker
      currentStep="RECEIPTS"
      label="Receipt workflow"
      steps={[
        ...sourceSteps,
        {
          code: "RECEIPTS",
          label: "Receipts",
          documentNo: receiptNo || "Choose",
          dropdownItems: receiptOptions.map((receipt) => ({
            type: "link" as const,
            icon: ReceiptText,
            label:
              receipt.code === code && receiptNo
                ? `${label} · ${receiptNo}`
                : `Create ${receipt.label}`,
            href:
              receipt.code === code && recordId
                ? `${baseHref}/view/${recordId}`
                : `${receipt.href}/add`,
          })),
        },
      ]}
    />
  );
}
