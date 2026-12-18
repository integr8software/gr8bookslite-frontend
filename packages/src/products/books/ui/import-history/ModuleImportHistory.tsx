"use client";

import { useEffect, useState } from "react";
import { fetchModuleImportHistory, type ModuleImportHistoryEntry, type ModuleImportKey } from "@gr8books/frontend/products/books/services/import-history/ModuleImportHistoryApi";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function ModuleImportHistory({ moduleKey, refreshKey = 0 }: { moduleKey: ModuleImportKey; refreshKey?: number }) {
  const importedLabel = moduleKey === "material-request" ? "added to draft" : "imported";
  const [uploads, setUploads] = useState<ModuleImportHistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [recordedVersion, setRecordedVersion] = useState(0);

  useEffect(() => {
    const onRecorded = (event: Event) => {
      if ((event as CustomEvent<ModuleImportKey>).detail === moduleKey) setRecordedVersion((version) => version + 1);
    };
    window.addEventListener("module-import-history-recorded", onRecorded);
    return () => window.removeEventListener("module-import-history-recorded", onRecorded);
  }, [moduleKey]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchModuleImportHistory(moduleKey)
      .then((result) => { if (active) { setUploads(result); setError(null); } })
      .catch((failure) => { if (active) setError(failure instanceof Error ? failure.message : "Could not load upload history."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [moduleKey, refreshKey, recordedVersion]);

  return <section className="rounded-xl border border-darknavy/10 bg-white p-4" aria-label="Upload history and audit trail">
    <h2 className="text-base font-semibold text-darknavy">Upload history and audit trail</h2>
    {error ? <p role="alert" className="mt-3 text-sm text-coralpink">{error}</p> : null}
    {loading ? <p className="mt-3 text-sm text-darknavy/60">Loading upload history…</p> : null}
    {!loading && !error && !uploads.length ? <p className="mt-3 text-sm text-darknavy/60">No uploads recorded yet.</p> : null}
    {uploads.length ? <div className="mt-3 space-y-2">{uploads.map((upload) => <details key={upload.id} className="rounded-lg border border-darknavy/10 px-3 py-2">
      <summary className="cursor-pointer text-sm text-darknavy">
        <span className="font-semibold">{upload.fileName}</span>
        <span className="ml-2 text-darknavy/65">{upload.importedCount}/{upload.attemptedCount} {importedLabel} · Uploaded by {upload.actorName}{upload.actorEmail && upload.actorEmail !== upload.actorName ? ` (${upload.actorEmail})` : ""} · Uploaded on <time dateTime={upload.createdAt}>{formatDateTime(new Date(upload.createdAt))}</time></span>
      </summary>
      <div className="mt-2 border-t border-darknavy/10 pt-2 text-sm text-darknavy/75">
        <p>Action: {upload.failureReason ? (upload.importedCount ? "Partially completed upload" : "Failed upload") : "Completed upload"} · Selection: {upload.mode.replaceAll("-", " ")}</p>
        {upload.failureReason ? <p className="mt-1 text-coralpink">Failure: {upload.failureReason}</p> : null}
        {upload.records.length ? <ul className="mt-2 list-inside list-disc">{upload.records.map((record, index) => <li key={`${upload.id}-${index}`}>{record}</li>)}</ul> : <p className="mt-2">No records were imported.</p>}
      </div>
    </details>)}</div> : null}
  </section>;
}
