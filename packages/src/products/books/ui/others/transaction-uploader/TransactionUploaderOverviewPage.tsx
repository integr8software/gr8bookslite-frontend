"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, FileUp, Plus, Search, TriangleAlert } from "lucide-react";
import {
  TransactionUploaderAddHref,
  getTransactionUploaderViewHref,
} from "@gr8books/frontend/products/books/constants/others/transaction-uploader/TransactionUploaderConstants";
import {
  fetchTransactionUploadHistory,
  type TransactionUploadHistory,
} from "@gr8books/frontend/products/books/services/others/transaction-uploader/TransactionUploaderApi";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

export function TransactionUploaderOverviewPage() {
  const [uploads, setUploads] = useState<TransactionUploadHistory[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => {
    fetchTransactionUploadHistory()
      .then(setUploads)
      .catch((cause: unknown) => setError(getApiErrorMessage(cause, "Could not load uploads.")))
      .finally(() => setLoading(false));
  }, []);
  const filtered = useMemo(
    () =>
      uploads.filter((upload) =>
        `${upload.fileName} ${upload.actorName} ${upload.records.join(" ")}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [uploads, query],
  );
  const visible = filtered.slice((page - 1) * 10, page * 10);
  const successful = uploads.reduce((total, upload) => total + upload.importedCount, 0);
  const failed = uploads.reduce((total, upload) => total + upload.attemptedCount - upload.importedCount, 0);
  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Transaction Uploader"
        description="Upload complete transactions into supported modules and review each batch."
        eyebrow={
          <>
            <FileUp className="h-3.5 w-3.5" /> Others
          </>
        }
        actions={
          <Link href={TransactionUploaderAddHref} className={moduleHeaderActionClassNames.primary}>
            <Plus className="h-4 w-4" /> Start New Upload
          </Link>
        }
      />
      <ModuleStatisticCards
        compact
        isLoading={loading}
        items={[
          { label: "Uploads", value: uploads.length, icon: FileUp, tone: "blue" },
          { label: "Created", value: successful, icon: CheckCircle2, tone: "emerald" },
          { label: "Failed", value: failed, icon: TriangleAlert, tone: "amber" },
        ]}
      />
      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-darknavy/10 p-4">
          <h2 className="text-sm font-bold text-darknavy">Upload history</h2>
          <label className="flex h-9 items-center gap-2 rounded-md border border-darknavy/15 px-3 text-sm text-darknavy">
            <Search className="h-4 w-4 text-darknavy/50" />
            <input
              className="outline-none"
              aria-label="Search uploads"
              placeholder="Search uploads"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </label>
        </div>
        {error && (
          <p role="alert" className="m-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {loading ? (
          <p className="p-8 text-center text-sm text-darknavy/55">Loading uploads…</p>
        ) : !visible.length ? (
          <p className="p-10 text-center text-sm text-darknavy/55">No transaction uploads found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="bg-darknavy/5 text-xs uppercase tracking-wide text-darknavy/60">
                <tr>
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Uploaded by</th>
                  <th className="px-4 py-3 text-right">Created</th>
                  <th className="px-4 py-3 text-right">Failed</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((upload) => (
                  <tr key={upload.id} className="border-t border-darknavy/10 text-darknavy">
                    <td className="px-4 py-3 font-medium">{upload.fileName}</td>
                    <td className="whitespace-nowrap px-4 py-3">{new Date(upload.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3">{upload.actorName}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{upload.importedCount}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{upload.attemptedCount - upload.importedCount}</td>
                    <td className="px-4 py-3">
                      {upload.importedCount === upload.attemptedCount ? "Completed" : upload.importedCount ? "Partial" : "Failed"}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        className="font-semibold text-darknavy underline hover:text-coralpink"
                        href={getTransactionUploaderViewHref(upload.id)}
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {filtered.length > 10 && (
          <div className="flex items-center justify-end gap-3 border-t border-darknavy/10 px-4 py-3 text-xs text-darknavy">
            <button type="button" disabled={page === 1} onClick={() => setPage((current) => current - 1)} className="disabled:opacity-40">
              Previous
            </button>
            <span>
              Page {page} of {Math.ceil(filtered.length / 10)}
            </span>
            <button
              type="button"
              disabled={page * 10 >= filtered.length}
              onClick={() => setPage((current) => current + 1)}
              className="disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
