"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, FileUp } from "lucide-react";
import { TransactionUploaderHref } from "@gr8books/frontend/products/books/constants/others/transaction-uploader/TransactionUploaderConstants";
import {
  fetchTransactionUploadHistory,
  type TransactionUploadHistory,
} from "@gr8books/frontend/products/books/services/others/transaction-uploader/TransactionUploaderApi";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function TransactionUploaderHistoryPage({ recordId }: { recordId: string }) {
  const [upload, setUpload] = useState<TransactionUploadHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    fetchTransactionUploadHistory()
      .then((uploads) => setUpload(uploads.find((item) => item.id === recordId) ?? null))
      .catch((cause: unknown) => setError(getApiErrorMessage(cause, "Could not load the upload.")))
      .finally(() => setLoading(false));
  }, [recordId]);
  return (
    <section className="grid gap-4">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={upload ? `View Transaction Upload | ${upload.fileName}` : "View Transaction Upload"}
        description="Review the saved upload result and created record references."
        eyebrow={
          <>
            <FileUp className="h-3.5 w-3.5" /> Transaction Uploader
          </>
        }
        actions={
          <Link href={TransactionUploaderHref} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        }
      />
      <div className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-sm">
        {loading ? (
          <p className="text-sm text-darknavy/60">Loading upload…</p>
        ) : error ? (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        ) : !upload ? (
          <p className="text-sm text-darknavy/60">Upload not found in the latest 100 history entries.</p>
        ) : (
          <>
            <dl className="grid gap-4 border-b border-darknavy/10 pb-5 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-xs text-darknavy/55">Date</dt>
                <dd className="mt-1 font-medium text-darknavy">{new Date(upload.createdAt).toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-xs text-darknavy/55">Uploaded by</dt>
                <dd className="mt-1 font-medium text-darknavy">{upload.actorName}</dd>
              </div>
              <div>
                <dt className="text-xs text-darknavy/55">Created</dt>
                <dd className="mt-1 font-medium text-darknavy">
                  {upload.importedCount} / {upload.attemptedCount}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-darknavy/55">Status</dt>
                <dd className="mt-1 font-medium text-darknavy">
                  {upload.importedCount === upload.attemptedCount ? "Completed" : upload.importedCount ? "Partial" : "Failed"}
                </dd>
              </div>
            </dl>
            {upload.failureReason && <p className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">{upload.failureReason}</p>}
            <h2 className="mt-5 text-sm font-bold text-darknavy">Created records</h2>
            {upload.records.length ? (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-darknavy">
                {upload.records.map((record, index) => (
                  <li key={`${record}-${index}`}>{record}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-darknavy/55">No records were created.</p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
