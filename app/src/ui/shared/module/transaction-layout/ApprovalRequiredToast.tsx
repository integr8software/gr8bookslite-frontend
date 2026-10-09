"use client";

import { ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { ApprovalManagementHref } from "@/app/src/constants/modules/approval-management/ApprovalManagementConstants";

type ApprovalRequiredToastOptions = {
  moduleCode: "PR" | "PO" | "APV" | "CA" | "PCV" | "PCR" | "RF" | "RFR" | "CR" | "B" | "SQ" | "SO";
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
      <div className="flex max-w-md flex-col gap-2 rounded-xl border border-amber-300 bg-white px-4 py-3 shadow-lg">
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
