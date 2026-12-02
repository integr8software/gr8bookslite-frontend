"use client";

import { useEffect, useState } from "react";
import { fetchResponsibilityCenterUploadHistory } from "@gr8books/frontend/products/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterApi";
import type { ResponsibilityCenterUpload } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function ResponsibilityCenterUploadHistory({ refreshKey }: { refreshKey: number }) {
  const [uploads, setUploads] = useState<ResponsibilityCenterUpload[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchResponsibilityCenterUploadHistory()
      .then((records) => { if (active) { setUploads(records); setError(null); } })
      .catch((failure) => { if (active) setError(failure instanceof Error ? failure.message : "Could not load upload history."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [refreshKey]);

  return <section className="rounded-xl border border-darknavy/10 bg-white p-4" aria-labelledby="responsibility-center-upload-history-title">
    <div className="flex items-center justify-between gap-3">
      <div>
        <h2 id="responsibility-center-upload-history-title" className="text-base font-semibold text-darknavy">Upload history and audit trail</h2>
        <p className="text-sm text-darknavy/60">Recent uploads, who submitted them, and the centers created.</p>
      </div>
    </div>
    {error ? <p role="alert" className="mt-3 text-sm text-coralpink">{error}</p> : null}
    {isLoading ? <p className="mt-3 text-sm text-darknavy/60">Loading upload history…</p> : null}
    {!isLoading && !error && !uploads.length ? <p className="mt-3 text-sm text-darknavy/60">No uploads recorded yet.</p> : null}
    {uploads.length ? <div className="mt-3 space-y-2">{uploads.map((upload) => <details key={upload.id} className="rounded-lg border border-darknavy/10 px-3 py-2">
      <summary className="cursor-pointer text-sm text-darknavy">
        <span className="font-semibold">{upload.fileName}</span>
        <span className="ml-2 text-darknavy/65">
          {upload.importedCount}/{upload.attemptedCount} imported · Uploaded by {upload.actorName}
          {upload.actorEmail && upload.actorEmail !== upload.actorName ? ` (${upload.actorEmail})` : ""}
          {" · Uploaded on "}<time dateTime={upload.createdAt}>{formatDateTime(new Date(upload.createdAt))}</time>
        </span>
      </summary>
      <div className="mt-2 border-t border-darknavy/10 pt-2 text-sm text-darknavy/75">
        <p>Action: {upload.failureReason ? (upload.importedCount ? "Partially completed upload" : "Failed upload") : "Completed upload"} · Selection: {upload.mode.replaceAll("-", " ")}</p>
        {upload.failureReason ? <p className="mt-1 text-coralpink">Failure: {upload.failureReason}</p> : null}
        {upload.centers.length ? <ul className="mt-2 list-inside list-disc">{upload.centers.map((center) => <li key={center.id}>{center.code} — {center.name}</li>)}</ul> : <p className="mt-2">No centers were created.</p>}
      </div>
    </details>)}</div> : null}
  </section>;
}
