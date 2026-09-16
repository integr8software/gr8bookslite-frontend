"use client";

import { useState, useRef, useEffect, useLayoutEffect } from "react";
import {
  X,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Sparkles,
  Columns2,
  FileText,
  Eye,
  ExternalLink,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
} from "lucide-react";
import type { TransactionAttachment } from "@/app/src/types/shared/transaction-setup/TransactionAttachmentTypes";
import { formatFileSize } from "@/app/src/utils/file.util";
import { joinClasses } from "@/app/src/ui/shared/module/module-table/utils";

type OcrReviewDialogProps = {
  attachment: TransactionAttachment | null;
  isOpen: boolean;
  onClose: () => void;
};

type ViewMode = "split" | "data" | "preview";

export function OcrReviewDialog({
  attachment,
  isOpen,
  onClose,
}: OcrReviewDialogProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("split");

  if (!isOpen || !attachment) {
    return null;
  }

  const ocrResult = attachment.ocrResult;
  const isPdf =
    attachment.type === "application/pdf" ||
    attachment.name.toLowerCase().endsWith(".pdf");
  const isImage =
    attachment.type?.startsWith("image/") ||
    /\.(png|jpe?g|webp|bmp|gif)$/i.test(attachment.name);
  const hasPreview = Boolean(attachment.dataUrl);

  const effectiveViewMode = hasPreview ? viewMode : "data";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ocr-review-title"
      className="fixed inset-0 z-50 flex justify-center overflow-y-auto bg-darknavy/50 p-2 sm:p-4 backdrop-blur-xs"
    >
      <div
        className={joinClasses(
          "relative my-auto flex w-full flex-col rounded-xl border border-darknavy/10 bg-white shadow-2xl transition-all overflow-hidden",
          effectiveViewMode === "data"
            ? "max-w-3xl max-h-[90vh]"
            : "max-w-6xl xl:max-w-7xl h-[90vh] max-h-[90vh]",
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-darknavy/10 bg-white px-5 py-3 gap-3 shrink-0 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-skyblue/10 text-skyblue">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="ocr-review-title" className="text-base font-bold text-darknavy truncate">
                OCR Document Review
              </h2>
              <p className="text-xs text-darknavy/60 truncate max-w-sm sm:max-w-md">
                {attachment.name} ({formatFileSize(attachment.size ?? 0)})
              </p>
            </div>
          </div>

          {/* View Mode Controls & Actions */}
          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            {hasPreview ? (
              <div className="flex items-center rounded-lg border border-darknavy/10 bg-offwhite/50 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("split")}
                  className={joinClasses(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition",
                    effectiveViewMode === "split"
                      ? "bg-white text-darknavy shadow-xs"
                      : "text-darknavy/60 hover:text-darknavy",
                  )}
                  title="Side-by-side split view"
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Split View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("data")}
                  className={joinClasses(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition",
                    effectiveViewMode === "data"
                      ? "bg-white text-darknavy shadow-xs"
                      : "text-darknavy/60 hover:text-darknavy",
                  )}
                  title="Extracted data only"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Extracted Data</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("preview")}
                  className={joinClasses(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition",
                    effectiveViewMode === "preview"
                      ? "bg-white text-darknavy shadow-xs"
                      : "text-darknavy/60 hover:text-darknavy",
                  )}
                  title="Document preview only"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Document</span>
                </button>
              </div>
            ) : null}

            {attachment.dataUrl ? (
              <>
                <a
                  href={attachment.dataUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-darknavy/10 text-darknavy/70 transition hover:bg-offwhite"
                  title="Open file in new tab"
                  aria-label="Open file in new tab"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
                <a
                  href={attachment.dataUrl}
                  download={attachment.name}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-darknavy/10 text-darknavy/70 transition hover:bg-offwhite"
                  title="Download file"
                  aria-label="Download file"
                >
                  <Download className="h-4 w-4" />
                </a>
              </>
            ) : null}

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-darknavy/40 hover:bg-offwhite hover:text-darknavy transition"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 min-h-0 overflow-hidden relative">
          {effectiveViewMode === "split" ? (
            <div className="grid h-full min-h-0 grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-darknavy/10">
              {/* Left Column: File Preview */}
              <div className="h-[45vh] lg:h-full min-h-0 overflow-hidden p-3 sm:p-4 bg-offwhite/30 flex flex-col">
                <div className="flex items-center justify-between pb-2 text-xs font-bold text-darknavy/70 uppercase tracking-wider shrink-0">
                  <span>Document Preview ({isPdf ? "PDF" : isImage ? "Image" : "Document"})</span>
                  {attachment.size ? <span>{formatFileSize(attachment.size)}</span> : null}
                </div>
                <div className="flex-1 min-h-0 overflow-hidden rounded-lg border border-darknavy/10 bg-white">
                  <FilePreviewPane
                    dataUrl={attachment.dataUrl}
                    fileName={attachment.name}
                    isPdf={isPdf}
                    isImage={isImage}
                  />
                </div>
              </div>

              {/* Right Column: OCR Extracted Data */}
              <div className="h-[45vh] lg:h-full min-h-0 overflow-y-auto p-4 sm:p-5 space-y-5">
                <ExtractedDataDetails ocrResult={ocrResult} />
              </div>
            </div>
          ) : effectiveViewMode === "preview" ? (
            /* Document Preview Only */
            <div className="h-full min-h-0 p-4 sm:p-5 bg-offwhite/30 flex flex-col overflow-hidden">
              <div className="flex items-center justify-between pb-2 text-xs font-bold text-darknavy/70 uppercase tracking-wider shrink-0">
                <span>Document Preview ({attachment.name})</span>
                {attachment.size ? <span>{formatFileSize(attachment.size)}</span> : null}
              </div>
              <div className="flex-1 min-h-0 overflow-hidden rounded-lg border border-darknavy/10 bg-white">
                <FilePreviewPane
                  dataUrl={attachment.dataUrl}
                  fileName={attachment.name}
                  isPdf={isPdf}
                  isImage={isImage}
                />
              </div>
            </div>
          ) : (
            /* Extracted Data Only */
            <div className="h-full overflow-y-auto p-5 sm:p-6 space-y-6">
              <ExtractedDataDetails ocrResult={ocrResult} />
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="flex items-center justify-between border-t border-darknavy/10 px-5 sm:px-6 py-2.5 bg-offwhite/40 shrink-0 z-20">
          <span className="text-xs text-darknavy/55">
            {ocrResult?.reviewRequired
              ? "Human review required before ledger posting."
              : "Review completed. Document verified."}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-darknavy/20 bg-white px-4 py-1.5 text-xs font-semibold text-darknavy shadow-xs transition hover:bg-offwhite"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function FilePreviewPane({
  dataUrl,
  fileName,
  isPdf,
  isImage,
}: {
  dataUrl?: string;
  fileName: string;
  isPdf: boolean;
  isImage: boolean;
}) {
  if (!dataUrl) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-darknavy/50">
        <FileText className="h-10 w-10 text-darknavy/30 mb-2" />
        <p className="text-sm font-medium">Document content is unavailable for preview.</p>
        <p className="text-xs text-darknavy/40 mt-1">Please re-upload to preview this file.</p>
      </div>
    );
  }

  if (isPdf) {
    return (
      <iframe
        src={`${dataUrl}#toolbar=1&navpanes=0`}
        title={`Preview of ${fileName}`}
        className="h-full w-full border-0"
      />
    );
  }

  if (isImage) {
    return <ImagePreviewViewer dataUrl={dataUrl} fileName={fileName} />;
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-darknavy/50">
      <FileText className="h-10 w-10 text-darknavy/30 mb-2" />
      <p className="text-sm font-medium">{fileName}</p>
      <a
        href={dataUrl}
        download={fileName}
        className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-darknavy px-3 py-1.5 text-xs font-semibold text-white hover:bg-darknavy/90"
      >
        <Download className="h-3.5 w-3.5" />
        Download to view
      </a>
    </div>
  );
}

function rotateImageDataUrl(src: string, angle: number): Promise<string> {
  if (angle === 0) {
    return Promise.resolve(src);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(src);
        return;
      }

      const isSideways = angle === 90 || angle === 270;
      canvas.width = isSideways ? img.height : img.width;
      canvas.height = isSideways ? img.width : img.height;

      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((angle * Math.PI) / 180);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);

      const mime = src.startsWith("data:image/png") ? "image/png" : "image/jpeg";
      resolve(canvas.toDataURL(mime, 0.95));
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

function ImagePreviewViewer({
  dataUrl,
  fileName,
}: {
  dataUrl: string;
  fileName: string;
}) {
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [displayDataUrl, setDisplayDataUrl] = useState<string>(dataUrl);
  const [isRotating, setIsRotating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });
  const pendingScrollRef = useRef<{ scrollLeft: number; scrollTop: number } | null>(null);

  // Synchronously restore focal point scroll position after DOM width expands/contracts
  useLayoutEffect(() => {
    if (pendingScrollRef.current && containerRef.current) {
      containerRef.current.scrollLeft = pendingScrollRef.current.scrollLeft;
      containerRef.current.scrollTop = pendingScrollRef.current.scrollTop;
      pendingScrollRef.current = null;
    }
  }, [zoom]);

  useEffect(() => {
    setDisplayDataUrl(dataUrl);
    setRotation(0);
    setZoom(1);
    if (containerRef.current) {
      containerRef.current.scrollLeft = 0;
      containerRef.current.scrollTop = 0;
    }
  }, [dataUrl]);

  // Non-passive wheel listener for smooth focal-point zoom targeting cursor position
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();

      if (e.deltaY === 0) return;

      // Continuous proportional delta scaling (smooth on both discrete mouse wheels and trackpads)
      const delta = -e.deltaY;
      const factor = 1 + Math.min(Math.max(delta / 350, -0.2), 0.2);
      const nextZoom = Math.min(Math.max(Math.round(zoom * factor * 100) / 100, 0.5), 5.0);

      if (nextZoom === zoom) return;

      const rect = container.getBoundingClientRect();
      const offsetX = e.clientX - rect.left;
      const offsetY = e.clientY - rect.top;

      const scaleRatio = nextZoom / zoom;
      const newScrollLeft = (container.scrollLeft + offsetX) * scaleRatio - offsetX;
      const newScrollTop = (container.scrollTop + offsetY) * scaleRatio - offsetY;

      pendingScrollRef.current = {
        scrollLeft: nextZoom <= 1 ? 0 : Math.max(0, newScrollLeft),
        scrollTop: nextZoom <= 1 ? 0 : Math.max(0, newScrollTop),
      };

      setZoom(nextZoom);
    };

    container.addEventListener("wheel", handleWheelNative, { passive: false });
    return () => {
      container.removeEventListener("wheel", handleWheelNative);
    };
  }, [zoom]);

  function applyZoomWithCenter(nextZoom: number) {
    const container = containerRef.current;
    if (container) {
      const offsetX = container.clientWidth / 2;
      const offsetY = container.clientHeight / 2;
      const scaleRatio = nextZoom / zoom;
      pendingScrollRef.current = {
        scrollLeft: nextZoom <= 1 ? 0 : Math.max(0, (container.scrollLeft + offsetX) * scaleRatio - offsetX),
        scrollTop: nextZoom <= 1 ? 0 : Math.max(0, (container.scrollTop + offsetY) * scaleRatio - offsetY),
      };
    }
    setZoom(nextZoom);
  }

  function handleZoomIn() {
    let nextZoom: number;
    if (zoom < 2) nextZoom = Math.round((zoom + 0.25) * 100) / 100;
    else if (zoom < 5) nextZoom = Math.round((zoom + 0.5) * 100) / 100;
    else nextZoom = zoom;
    applyZoomWithCenter(Math.min(nextZoom, 5));
  }

  function handleZoomOut() {
    let nextZoom: number;
    if (zoom > 2) nextZoom = Math.round((zoom - 0.5) * 100) / 100;
    else if (zoom > 0.5) nextZoom = Math.round((zoom - 0.25) * 100) / 100;
    else nextZoom = zoom;
    applyZoomWithCenter(Math.max(nextZoom, 0.5));
  }

  function handleReset() {
    setDisplayDataUrl(dataUrl);
    setZoom(1);
    setRotation(0);
    if (containerRef.current) {
      containerRef.current.scrollLeft = 0;
      containerRef.current.scrollTop = 0;
    }
  }

  async function handleRotate() {
    if (isRotating) return;
    setIsRotating(true);
    try {
      const nextRotation = (rotation + 90) % 360;
      const rotated = await rotateImageDataUrl(dataUrl, nextRotation);
      setDisplayDataUrl(rotated);
      setRotation(nextRotation);
    } catch (err) {
      console.error("Failed to rotate image", err);
    } finally {
      setIsRotating(false);
    }
  }

  function handleMouseDown(e: React.MouseEvent<HTMLDivElement>) {
    if (e.button !== 0 || !containerRef.current) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      scrollLeft: containerRef.current.scrollLeft,
      scrollTop: containerRef.current.scrollTop,
    };
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!isDragging || !containerRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    containerRef.current.scrollLeft = dragStartRef.current.scrollLeft - dx;
    containerRef.current.scrollTop = dragStartRef.current.scrollTop - dy;
  }

  function handleMouseUp() {
    setIsDragging(false);
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-slate-100/70">
      {/* Zoom / Rotate Toolbar */}
      <div className="flex items-center justify-between border-b border-darknavy/10 bg-white/95 px-3 py-1.5 shadow-xs z-10 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-darknavy/70">
            Zoom: {Math.round(zoom * 100)}%
          </span>
          <span className="text-[10px] text-darknavy/45 hidden sm:inline font-normal">
            (Scroll to zoom at cursor · Drag to pan)
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= 0.5}
            className="rounded p-1 text-darknavy/70 hover:bg-offwhite hover:text-darknavy disabled:opacity-30 transition"
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= 5}
            className="rounded p-1 text-darknavy/70 hover:bg-offwhite hover:text-darknavy disabled:opacity-30 transition"
            title="Zoom In"
            aria-label="Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded p-1 text-darknavy/70 hover:bg-offwhite hover:text-darknavy transition"
            title="Reset Zoom & Rotation"
            aria-label="Reset Zoom & Rotation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRotate}
            disabled={isRotating}
            className="rounded p-1 text-darknavy/70 hover:bg-offwhite hover:text-darknavy disabled:opacity-50 transition"
            title="Rotate 90°"
            aria-label="Rotate 90°"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable image viewport — natural layout scaling enables 100% horizontal & vertical scrolling */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={joinClasses(
          "flex-1 overflow-auto p-4 min-h-0 select-none",
          zoom > 1 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default",
        )}
      >
        <div
          style={{
            width: `${Math.round(zoom * 100)}%`,
            minWidth: `${Math.round(zoom * 100)}%`,
          }}
          className="m-auto flex items-start justify-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={displayDataUrl}
            alt={`Preview of ${fileName}`}
            className="w-full h-auto rounded shadow-sm block"
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}

function ExtractedDataDetails({
  ocrResult,
}: {
  ocrResult?: TransactionAttachment["ocrResult"];
}) {
  if (!ocrResult) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        No detailed OCR extraction data available for this document.
      </div>
    );
  }

  return (
    <>
      {/* Status and Confidence Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-darknavy/10 bg-offwhite/50 p-3">
          <span className="text-xs font-medium text-darknavy/60">Module & Doc Type</span>
          <p className="mt-1 text-sm font-semibold text-darknavy truncate">
            {ocrResult.moduleCode} — {ocrResult.documentType || "Standard"}
          </p>
        </div>
        <div className="rounded-lg border border-darknavy/10 bg-offwhite/50 p-3">
          <span className="text-xs font-medium text-darknavy/60">Overall Confidence</span>
          <div className="mt-1 flex items-center gap-2">
            <span
              className={`text-base font-bold ${
                ocrResult.overallConfidence >= 90
                  ? "text-emerald-600"
                  : ocrResult.overallConfidence >= 75
                    ? "text-amber-600"
                    : "text-red-600"
              }`}
            >
              {ocrResult.overallConfidence.toFixed(1)}%
            </span>
            {ocrResult.overallConfidence >= 90 ? (
              <CheckCircle className="h-4 w-4 text-emerald-600" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            )}
          </div>
        </div>
        <div className="rounded-lg border border-darknavy/10 bg-offwhite/50 p-3">
          <span className="text-xs font-medium text-darknavy/60">Review Policy</span>
          <p className="mt-1 text-sm font-semibold text-darknavy truncate">
            {ocrResult.reviewPolicy || "Standard Review"}
          </p>
        </div>
      </div>

      {/* Warnings & Notices */}
      {ocrResult.warnings && ocrResult.warnings.length > 0 ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-800 space-y-1">
              <span className="font-semibold">Review Notices:</span>
              <ul className="list-disc list-inside space-y-0.5">
                {ocrResult.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {/* Extracted Form Fields */}
      {Object.keys(ocrResult.fields).length > 0 ? (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-darknavy/70 mb-2">
            Extracted Form Fields
          </h3>
          <div className="overflow-hidden rounded-lg border border-darknavy/10">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-darknavy/10 bg-offwhite/80 font-semibold text-darknavy/70">
                <tr>
                  <th className="px-3 py-2">Field</th>
                  <th className="px-3 py-2">Extracted Value</th>
                  <th className="px-3 py-2 text-center">Confidence</th>
                  <th className="px-3 py-2 text-center">Threshold</th>
                  <th className="px-3 py-2 text-center">Auto-fill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-darknavy/10 bg-white">
                {Object.entries(ocrResult.fields).map(([key, field]) => {
                  const isHigh = field.confidence >= field.ruleThreshold;
                  return (
                    <tr key={key} className="hover:bg-offwhite/40">
                      <td className="px-3 py-2 font-medium text-darknavy">
                        {field.label || key}
                      </td>
                      <td className="px-3 py-2 font-semibold text-darknavy break-all">
                        {field.value !== null && field.value !== undefined && field.value !== "" ? (
                          String(field.value)
                        ) : (
                          <span className="text-darknavy/40 italic">Not detected</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span
                          className={`inline-flex items-center rounded px-1.5 py-0.5 font-semibold ${
                            isHigh
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {field.confidence.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-3 py-2 text-center text-darknavy/60">
                        {field.ruleThreshold}%
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            field.autoFillEligible && field.meetsThreshold
                              ? "bg-sky-50 text-sky-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {field.autoFillEligible && field.meetsThreshold
                            ? "Eligible"
                            : "Manual Review"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Extracted Line Items */}
      {ocrResult.lineItems && ocrResult.lineItems.length > 0 ? (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-darknavy/70 mb-2">
            Extracted Line Items ({ocrResult.lineItems.length})
          </h3>
          <div className="overflow-hidden rounded-lg border border-darknavy/10">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-darknavy/10 bg-offwhite/80 font-semibold text-darknavy/70">
                <tr>
                  <th className="px-3 py-2 w-10 text-center">#</th>
                  <th className="px-3 py-2">Description</th>
                  <th className="px-3 py-2 text-right w-14">Qty</th>
                  <th className="px-3 py-2 text-right w-20">Unit Price</th>
                  <th className="px-3 py-2 text-right w-24">Total</th>
                  <th className="px-3 py-2 text-center w-16">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-darknavy/10 bg-white">
                {ocrResult.lineItems.map((item) => (
                  <tr key={item.lineNumber} className="hover:bg-offwhite/40">
                    <td className="px-3 py-2 text-center text-darknavy/60">
                      {item.lineNumber}
                    </td>
                    <td className="px-3 py-2 font-medium text-darknavy">
                      {item.itemDescription || "—"}
                    </td>
                    <td className="px-3 py-2 text-right text-darknavy/70">
                      {item.quantity ?? "—"}
                    </td>
                    <td className="px-3 py-2 text-right text-darknavy/70">
                      {item.unitPrice !== undefined ? item.unitPrice.toFixed(2) : "—"}
                    </td>
                    <td className="px-3 py-2 text-right font-semibold text-darknavy">
                      {item.totalAmount !== undefined ? item.totalAmount.toFixed(2) : "—"}
                    </td>
                    <td className="px-3 py-2 text-center text-emerald-700 font-semibold">
                      {item.confidence.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </>
  );
}
