"use client";

import { Download } from "lucide-react";
import type { ReactNode } from "react";
import type { useImportHeaderMapping } from "@gr8books/frontend/shared/hooks/module/useImportHeaderMapping";

type HeaderMapping = ReturnType<typeof useImportHeaderMapping>;

export function ImportHeaderMappingPanel({ mapping, headerContent, onDownloadTemplate, templateLoading = false }: { mapping: HeaderMapping; headerContent?: ReactNode; onDownloadTemplate?: () => void; templateLoading?: boolean }) {
  const source = mapping.source;
  if (!mapping.isMapping) return null;
  const rowCount = source ? source.originalRows.length - Number(source.hasHeader) : 0;

  return (
    <section className="flex h-full min-h-0 flex-col gap-3 overflow-auto text-sm text-darknavy" aria-label="Map uploaded columns">
      <p role="status" className="text-xs text-emerald-700">
        {mapping.notice || "Review the column mapping, then validate and preview."}
      </p>
      {headerContent}
      {mapping.error && (
        <p role="alert" className="rounded border border-coralpink/30 bg-coralpink/10 p-2 text-xs text-coralpink">
          {mapping.error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <label className="cursor-pointer rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold">
          Upload spreadsheet
          <input
            className="sr-only"
            type="file"
            accept=".xlsx,.csv,.tsv,.txt"
            disabled={mapping.isBusy}
            onChange={(event) => {
              void mapping.openFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
        {onDownloadTemplate && (
          <button type="button" disabled={mapping.isBusy || templateLoading} onClick={onDownloadTemplate} className="inline-flex items-center gap-2 rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold disabled:opacity-45">
            <Download className="h-4 w-4" aria-hidden="true" /> {templateLoading ? "Loading selections…" : "Download Template"}
          </button>
        )}
        <span>.xlsx, .csv, .tsv, .txt · {source?.fileName ?? "No file selected"}</span>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={mapping.hasHeader}
            disabled={mapping.isBusy}
            onChange={(event) => mapping.setHeader(event.target.checked)}
          />
          First row contains headers
        </label>
        <button
          type="button"
          disabled={mapping.isBusy || !source?.hasHeader}
          onClick={() => void mapping.suggestWithAssistant()}
          className="rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold disabled:opacity-45"
        >
          {mapping.isBusy ? "Mapping…" : "AI mapping assistant"}
        </button>
      </div>
      <textarea
        aria-label="Paste spreadsheet rows"
        placeholder="Paste copied Excel rows here (tab or comma separated)"
        value={mapping.pasteText}
        disabled={mapping.isBusy}
        onChange={(event) => mapping.setPasteText(event.target.value)}
        onPaste={(event) => { const pasted = event.clipboardData.getData("text"); if (pasted) { event.preventDefault(); mapping.setPasteText(pasted); } }}
        className="min-h-24 w-full shrink-0 resize-y rounded border border-darknavy/20 bg-white p-2 font-mono text-xs"
      />
      <div className="flex flex-wrap items-end gap-2 rounded-md border border-darknavy/10 bg-offwhite p-3 text-xs">
        <label className="grid min-w-44 flex-1 gap-1 font-medium">
          Save mapping as
          <input
            className="rounded border border-darknavy/20 bg-white p-2"
            value={mapping.mappingName}
            onChange={(event) => mapping.setMappingName(event.target.value)}
            placeholder="e.g. Legacy export"
          />
        </label>
        <button
          type="button"
          className="rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold disabled:opacity-45"
          disabled={!source || !mapping.mappingName.trim() || mapping.isBusy}
          onClick={mapping.saveMapping}
        >
          Save mapping
        </button>
        {mapping.savedMappings.length > 0 && (
          <label className="grid min-w-44 flex-1 gap-1 font-medium">
            Saved mappings
            <select
              className="rounded border border-darknavy/20 bg-white p-2"
              defaultValue=""
              onChange={(event) => mapping.applySavedMapping(event.target.value)}
            >
              <option value="">Choose a saved mapping</option>
              {mapping.savedMappings.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {source && (
        <div className="rounded border border-skyblue/30 bg-skyblue/5 p-3 text-xs">
          <h3 className="font-semibold">Match import fields to uploaded columns</h3>
          <p className="mt-1 text-darknavy/65">
            Known header names are suggested. Choose a source column for each field; unused columns are ignored.
          </p>
          <div className="mt-3 grid max-h-64 gap-x-3 gap-y-2 overflow-auto sm:grid-cols-2 lg:grid-cols-3">
            {mapping.fields.map((field) => {
              const selectedIndex = source.mapping.indexOf(field);
              return (
                <label key={field} className="grid min-w-0 gap-1 font-medium">
                  <span>{field}{mapping.requiredFields.includes(field) ? " *" : ""}</span>
                  <select
                    aria-label={`Source column for ${field}`}
                    className="rounded border border-darknavy/20 bg-white p-2"
                    value={selectedIndex}
                    onChange={(event) => {
                      const index = Number(event.target.value);
                      if (index < 0) {
                        if (selectedIndex >= 0) mapping.setField(selectedIndex, null);
                      } else mapping.setField(index, field);
                    }}
                  >
                    <option value={-1}>Not mapped</option>
                    {source.headers.map((header, index) => (
                      <option key={index} value={index}>
                        {header}
                      </option>
                    ))}
                  </select>
                </label>
              );
            })}
          </div>
          <p className="mt-3 text-darknavy/65">
            {rowCount} data {rowCount === 1 ? "row" : "rows"} found. Validate and preview to check every field.
          </p>
        </div>
      )}
    </section>
  );
}

export function ImportHeaderMappingFooter({
  mapping,
  onCancel,
  importLabel,
}: {
  mapping: HeaderMapping;
  onCancel: () => void;
  importLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-darknavy">
      <span aria-live="polite" className="text-xs">
        Map columns, then validate and preview
      </span>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rounded border border-darknavy/20 px-3 py-2" disabled={mapping.isBusy} onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold disabled:opacity-45"
          disabled={mapping.isBusy || !mapping.source?.mapping.some(Boolean) || mapping.requiredFields.some((field) => !mapping.source?.mapping.includes(field))}
          onClick={() => void mapping.validateAndPreview()}
        >
          Validate and preview
        </button>
        <button type="button" className="rounded bg-darknavy px-3 py-2 font-semibold text-white opacity-45" disabled>
          {importLabel}
        </button>
      </div>
    </div>
  );
}

export function ImportPreviewHeading({ title, totalCount, validCount }: { title: string; totalCount: number; validCount: number }) {
  if (!totalCount) return null;
  const invalidCount = totalCount - validCount;
  return (
    <div className="grid gap-2 text-darknavy">
      <p role="status" className="text-xs text-emerald-700">
        Review and correct invalid cells before importing.
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title} data grid</h3>
        <span className="text-xs">
          {totalCount} rows · {invalidCount} need review · {validCount} ready
        </span>
      </div>
      <p className="text-xs text-darknavy/65">Review and edit each row in the grid before importing.</p>
    </div>
  );
}
