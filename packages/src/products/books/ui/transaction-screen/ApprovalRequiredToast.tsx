"use client";

import { ArrowRight, X } from "lucide-react";
import toast from "react-hot-toast";
import { ApprovalManagementHref } from "@gr8books/frontend/products/books/constants/approval-management/ApprovalManagementConstants";

type ApprovalRequiredToastOptions = {
  moduleCode: "PR" | "PO" | "APV" | "CA" | "CV" | "DV" | "PCV" | "PCR" | "RF" | "RFR" | "RFP" | "CR" | "AR" | "OR" | "B" | "BI" | "SQ" | "SQS" | "SO" | "DR" | "SI" | "SVI" | "JV";
  moduleLabel: string;
  documentNo: string;
  referenceId: string;
  returnTo: string;
  navigate: (href: string) => void;
};

export function showApprovalRequiredToast({
  moduleCode,
  moduleLabel,
  documentNo,
  referenceId,
  returnTo,
  navigate,
}: ApprovalRequiredToastOptions) {
  const query = new URLSearchParams({ moduleCode, referenceId, referenceNo: documentNo, returnTo });

  toast.custom(
    (currentToast) => (
      <div className="relative flex max-w-md flex-col gap-2 rounded-xl border border-amber-300 bg-white px-4 py-3 pr-10 shadow-lg">
        <button
          type="button"
          aria-label="Close approval notice"
          className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-md text-darknavy/55 transition hover:bg-darknavy/5 hover:text-darknavy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/45"
          onClick={() => toast.dismiss(currentToast.id)}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <p className="text-sm font-semibold text-darknavy">
          {moduleLabel} {documentNo} needs approval before you can continue. Approve it and you’ll return to the next step.
        </p>
        <button
          type="button"
          className="theme-accent-contrast-text inline-flex w-fit items-center gap-2 rounded-md bg-skyblue px-3 py-2 text-sm font-semibold !text-[var(--skyblue-contrast)] transition hover:opacity-90"
          onClick={() => {
            toast.dismiss(currentToast.id);
            navigate(`${ApprovalManagementHref}/approval-transactions?${query.toString()}`);
          }}
        >
          Open approval for {documentNo}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    ),
    { duration: 8000 },
  );
}
