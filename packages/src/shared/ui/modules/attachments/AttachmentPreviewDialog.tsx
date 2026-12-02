"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, FileText, X } from "lucide-react";
import { dataUrlToBlob } from "@gr8books/frontend/shared/utils/file.util";
export type PreviewableAttachment = {
  id: string;
  name: string;
  type?: string;
  dataUrl?: string;
  file?: File;
};

type AttachmentPreviewDialogProps = {
  attachment: PreviewableAttachment | null;
  onClose: () => void;
  mode?: "dialog" | "inline";
};

export function AttachmentPreviewDialog({ attachment, onClose, mode = "dialog" }: AttachmentPreviewDialogProps) {
  const [fileObjectUrl, setFileObjectUrl] = useState<{ id: string; url: string } | null>(null);
  const isInline = mode === "inline";

  useEffect(() => {
    const file = getAttachmentFile(attachment);
    if (!attachment || !file) return;
    const url = URL.createObjectURL(file);
    setFileObjectUrl({ id: attachment.id, url });
    return () => URL.revokeObjectURL(url);
  }, [attachment]);

  useEffect(() => {
    if (!attachment || isInline) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [attachment, isInline, onClose]);

  if (!attachment) return null;

  const source = attachment.dataUrl ?? (getAttachmentFile(attachment) && fileObjectUrl?.id === attachment.id ? fileObjectUrl.url : undefined);
  const fileName = attachment.name.toLowerCase();
  const mimeType = attachment.type?.toLowerCase() ?? "";
  const isPdf = mimeType === "application/pdf" || fileName.endsWith(".pdf");
  const isImage = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/bmp"].includes(mimeType)
    || /\.(jpe?g|png|gif|webp|bmp)$/.test(fileName);
  const isWord = fileName.endsWith(".docx");
  const isExcel = fileName.endsWith(".xlsx");

  const dialog = (
    <div
      role={isInline ? "region" : "dialog"}
      aria-modal={isInline ? undefined : true}
      aria-labelledby="attachment-preview-title"
      className={isInline
        ? "flex h-[48dvh] min-h-64 max-h-[35rem] w-full flex-col overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-sm"
        : "fixed inset-0 z-[9999] flex items-center justify-center bg-darknavy/60 p-3 sm:p-6"}
      onClick={isInline ? undefined : onClose}
    >
      <div
        className={isInline
          ? "flex min-h-0 w-full flex-1 flex-col overflow-hidden"
          : "flex h-[calc(100dvh-1.5rem)] max-h-[900px] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:h-[calc(100dvh-3rem)]"}
        onClick={isInline ? undefined : (event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-darknavy/10 px-4 py-3">
          <div className="min-w-0">
            <h2 id="attachment-preview-title" className="text-sm font-semibold text-darknavy">Attachment preview</h2>
            <p className="truncate text-xs text-darknavy/60" title={attachment.name}>{attachment.name}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {source ? (
              <a
                href={source}
                download={attachment.name}
                className="inline-flex items-center gap-1 rounded-md border border-darknavy/15 px-2.5 py-1.5 text-xs font-semibold text-darknavy hover:bg-offwhite"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download
              </a>
            ) : null}
            {!isInline ? (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-darknavy/70 hover:bg-offwhite"
                aria-label="Close attachment preview"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-offwhite/50">
          {source && isImage ? (
            // File data comes from the user's attachment and can be a data URL.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={source} alt={attachment.name} className="absolute inset-0 h-full w-full object-contain" />
          ) : source && isPdf ? (
            <iframe src={source} title={`Preview of ${attachment.name}`} className="h-full w-full border-0" />
          ) : source && isWord ? (
            <WordAttachmentPreview key={attachment.id} attachment={attachment} />
          ) : source && isExcel ? (
            <ExcelAttachmentPreview key={attachment.id} attachment={attachment} />
          ) : (
            <div className="px-6 text-center text-darknavy/60">
              <FileText className="mx-auto mb-3 h-10 w-10 text-darknavy/30" aria-hidden="true" />
              <p className="text-sm font-medium text-darknavy">
                {source ? "Preview is unavailable for this file type." : "File content is unavailable for preview."}
              </p>
              <p className="mt-1 text-xs">
                {source ? "Download the file to view it." : "Re-upload the file to preview it."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (isInline) return dialog;
  return typeof document === "undefined" ? dialog : createPortal(dialog, document.body);
}

function getAttachmentBlob(attachment: PreviewableAttachment) {
  const file = getAttachmentFile(attachment);
  if (file) return file;
  if (!attachment.dataUrl) throw new Error("File content is unavailable.");
  return dataUrlToBlob(attachment.dataUrl);
}

function getAttachmentFile(attachment: PreviewableAttachment | null): File | undefined {
  return typeof Blob !== "undefined" && attachment?.file instanceof Blob ? attachment.file : undefined;
}

function WordAttachmentPreview({ attachment }: { attachment: PreviewableAttachment }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    if (!container) return;
    container.replaceChildren();

    async function renderDocument() {
      try {
        const blob = getAttachmentBlob(attachment);
        const { renderAsync } = await import("docx-preview");
        const rendered = document.createElement("div");
        await renderAsync(blob, rendered, rendered, { renderAltChunks: false });
        if (cancelled || !container) return;
        container.replaceChildren(...Array.from(rendered.childNodes));
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    void renderDocument();
    return () => { cancelled = true; };
  }, [attachment]);

  return (
    <div className="h-full w-full overflow-auto p-3 sm:p-6">
      {status === "loading" ? <p className="text-center text-sm text-darknavy/60">Loading Word preview...</p> : null}
      {status === "error" ? <PreviewError /> : null}
      <div ref={containerRef} className={status === "ready" ? "mx-auto w-fit max-w-full" : "hidden"} />
    </div>
  );
}

type ExcelSheetPreview = {
  name: string;
  rows: string[][];
  columnCount: number;
  totalRows: number;
  totalColumns: number;
};

function ExcelAttachmentPreview({ attachment }: { attachment: PreviewableAttachment }) {
  const [sheets, setSheets] = useState<ExcelSheetPreview[] | null>(null);
  const [selectedSheet, setSelectedSheet] = useState(0);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function readWorkbook() {
      try {
        const blob = getAttachmentBlob(attachment);
        const ExcelJS = (await import("exceljs")).default;
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(await blob.arrayBuffer());
        const previews = workbook.worksheets.map((sheet) => {
          const rowCount = Math.min(sheet.rowCount, 200);
          const columnCount = Math.min(sheet.columnCount, 30);
          return {
            name: sheet.name,
            rows: Array.from({ length: rowCount }, (_, rowIndex) =>
              Array.from({ length: columnCount }, (_, columnIndex) =>
                sheet.getRow(rowIndex + 1).getCell(columnIndex + 1).text,
              ),
            ),
            columnCount,
            totalRows: sheet.rowCount,
            totalColumns: sheet.columnCount,
          };
        });
        if (!cancelled) setSheets(previews);
      } catch {
        if (!cancelled) setHasError(true);
      }
    }

    void readWorkbook();
    return () => { cancelled = true; };
  }, [attachment]);

  if (hasError) return <PreviewError />;
  if (!sheets) return <p className="text-sm text-darknavy/60">Loading Excel preview...</p>;
  if (sheets.length === 0) return <p className="text-sm text-darknavy/60">This workbook has no worksheets.</p>;

  const sheet = sheets[selectedSheet] ?? sheets[0];

  return (
    <div className="flex h-full w-full min-w-0 flex-col">
      <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-darknavy/10 bg-white px-3 pt-2">
        {sheets.map((item, index) => (
          <button
            key={`${item.name}-${index}`}
            type="button"
            onClick={() => setSelectedSheet(index)}
            className={index === selectedSheet
              ? "shrink-0 rounded-t-md border border-b-0 border-darknavy/15 bg-offwhite px-3 py-2 text-xs font-semibold text-darknavy"
              : "shrink-0 rounded-t-md px-3 py-2 text-xs text-darknavy/60 hover:bg-offwhite"}
          >
            {item.name}
          </button>
        ))}
      </div>
      {sheet.totalRows > 200 || sheet.totalColumns > 30 ? (
        <p className="shrink-0 border-b border-darknavy/10 bg-white px-3 py-1 text-xs text-darknavy/60">
          Showing the first 200 rows and 30 columns. Download to view the full workbook.
        </p>
      ) : null}
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-max min-w-full border-collapse bg-white text-xs text-darknavy">
          <thead className="sticky top-0 z-10 bg-offwhite">
            <tr>
              <th className="sticky left-0 z-20 border border-darknavy/10 bg-offwhite px-2 py-1" aria-label="Row number" />
              {Array.from({ length: sheet.columnCount }, (_, index) => (
                <th key={index} className="min-w-24 border border-darknavy/10 px-2 py-1 text-left font-semibold">
                  {excelColumnName(index + 1)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sheet.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                <th className="sticky left-0 border border-darknavy/10 bg-offwhite px-2 py-1 text-right font-medium">{rowIndex + 1}</th>
                {row.map((cell, columnIndex) => (
                  <td key={columnIndex} className="max-w-72 border border-darknavy/10 px-2 py-1 align-top break-words">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function excelColumnName(index: number) {
  let name = "";
  while (index > 0) {
    index -= 1;
    name = String.fromCharCode(65 + (index % 26)) + name;
    index = Math.floor(index / 26);
  }
  return name;
}

function PreviewError() {
  return <p className="px-6 text-center text-sm text-darknavy/60">Unable to preview this file. Download it to view in Word or Excel.</p>;
}
