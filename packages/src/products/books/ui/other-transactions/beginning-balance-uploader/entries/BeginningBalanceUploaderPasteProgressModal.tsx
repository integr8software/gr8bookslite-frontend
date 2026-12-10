"use client";

import { Loader2, X } from "lucide-react";
import type { BeginningBalanceUploaderPasteProgress } from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";

type BeginningBalanceUploaderPasteProgressModalProps = {
  progress: BeginningBalanceUploaderPasteProgress;
  onCancel?: () => void;
};

export function BeginningBalanceUploaderPasteProgressModal({
  progress,
  onCancel,
}: BeginningBalanceUploaderPasteProgressModalProps) {
  if (!progress.isPasting) {
    return null;
  }

  const isComplete = progress.percent >= 100;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="paste-progress-title"
      className="fixed inset-0 z-140 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-darknavy/10 bg-white p-6 shadow-2xl">
        <div className="flex items-start gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-skyblue/10 text-skyblue">
            <Loader2 className="size-5 animate-spin text-skyblue" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 id="paste-progress-title" className="text-base font-semibold text-darknavy">
              Pasting Accounting Entries
            </h3>
            <p className="mt-0.5 text-xs text-darknavy/65">
              Populating and mapping rows from clipboard into the table...
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-skyblue/25 bg-skyblue/5 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-darknavy">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-skyblue animate-ping" />
              <span>{isComplete ? "Finalizing rows..." : "Processing clipboard data"}</span>
            </span>
            <span className="font-mono text-sm font-bold text-skyblue">
              {progress.percent}%
            </span>
          </div>

          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-darknavy/10">
            <div
              className="h-full rounded-full bg-skyblue transition-all duration-150 ease-out shadow-xs"
              style={{ width: `${Math.max(4, progress.percent)}%` }}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium text-darknavy/60">
            <span>
              {progress.processed.toLocaleString()} of {progress.total.toLocaleString()} rows
            </span>
            <span>
              {isComplete ? "Almost done" : "Please wait..."}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-[11px] text-darknavy/45">
            Please keep this tab open while rows are being inserted.
          </p>
          {onCancel && !isComplete ? (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-darknavy/60 transition hover:bg-darknavy/5 hover:text-darknavy"
            >
              <X className="size-3.5" aria-hidden="true" />
              <span>Cancel</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
