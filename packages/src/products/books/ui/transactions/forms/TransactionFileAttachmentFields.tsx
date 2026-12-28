"use client";

import { useState, useRef, useEffect, type ChangeEvent, type DragEvent } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Download,
  Eye,
  FileText,
  Loader2,
  Paperclip,
  RotateCw,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import type {
  TransactionAttachment,
  TransactionAttachmentPurpose,
} from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import { joinClasses, moduleAccentClassNames } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatFileSize } from "@gr8books/frontend/shared/utils/file.util";
import { extractOcrDocumentApi } from "@gr8books/frontend/products/books/services/ocr/OcrApi";
import { OcrReviewDialog } from "@gr8books/frontend/products/books/ui/transactions/dialogs/OcrReviewDialog";
import { AttachmentPreviewDialog } from "@gr8books/frontend/shared/ui/modules/attachments/AttachmentPreviewDialog";
import { isTransactionAttachmentWithinSizeLimit } from "@gr8books/frontend/products/books/validations/transaction-setup/TransactionAttachmentValidation";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type TransactionFileAttachmentFieldsProps<TAttachment extends TransactionAttachment = TransactionAttachment> = {
  attachments?: TAttachment[];
  inputId: string;
  inputName: string;
  isReadonly: boolean;
  uploadTitle: string;
  compact?: boolean;
  preserveDataUrl?: boolean;
  enableOcr?: boolean;
  maxFileSizeBytes?: number;
  maxTotalFileSizeBytes?: number;
  moduleCode?: string;
  onAttachmentsChange: (attachments: TAttachment[]) => void;
  onOcrApply?: (attachments: TAttachment[]) => void;
};

const PURPOSE_OCR: TransactionAttachmentPurpose = "ocr";
const PURPOSE_SUPPORTING: TransactionAttachmentPurpose = "supporting";
const OCR_SUPPORTED_MIME_TYPES = new Set(["application/pdf", "image/jpeg", "image/png"]);
const OCR_SUPPORTED_EXTENSIONS = new Set(["pdf", "jpg", "jpeg", "png"]);
const EMPTY_TRANSACTION_ATTACHMENTS: TransactionAttachment[] = [];

export function TransactionFileAttachmentFields<TAttachment extends TransactionAttachment = TransactionAttachment>({
  attachments,
  inputId,
  inputName,
  isReadonly,
  uploadTitle,
  compact = false,
  preserveDataUrl = false,
  enableOcr = false,
  maxFileSizeBytes,
  maxTotalFileSizeBytes,
  moduleCode = "",
  onAttachmentsChange,
  onOcrApply,
}: TransactionFileAttachmentFieldsProps<TAttachment>) {
  const [uploadPurpose, setUploadPurpose] = useState<TransactionAttachmentPurpose>(enableOcr ? PURPOSE_OCR : PURPOSE_SUPPORTING);
  const [selectedReviewAttachment, setSelectedReviewAttachment] = useState<TransactionAttachment | null>(null);
  const [selectedPreviewAttachment, setSelectedPreviewAttachment] = useState<TransactionAttachment | null>(null);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const attachmentList = Array.isArray(attachments)
    ? attachments
    : (EMPTY_TRANSACTION_ATTACHMENTS as TAttachment[]);
  const attachmentsRef = useRef<TAttachment[]>(attachmentList);
  useEffect(() => {
    attachmentsRef.current = attachmentList.map((attachment) => {
      const transientAttachment = attachmentsRef.current.find((current) => current.id === attachment.id);
      return transientAttachment?.file
        ? ({ ...transientAttachment, ...attachment, file: transientAttachment.file } as TAttachment)
        : attachment;
    });
  }, [attachmentList]);

  function updateAttachments(newAttachments: TAttachment[]) {
    attachmentsRef.current = newAttachments;
    onAttachmentsChange(newAttachments.map((attachment) => toPersistedAttachment(attachment, preserveDataUrl)));
  }

  async function processOcrScan(attachmentToScan: TAttachment, fileObj: File) {
    if (!moduleCode) {
      return;
    }

    try {
      const result = await extractOcrDocumentApi({
        file: fileObj,
        moduleCode,
      });

      const updated = attachmentsRef.current.map((att) => {
        if (att.id !== attachmentToScan.id) return att;
        return {
          ...att,
          status: (result.reviewRequired || result.status === "WARNING" ? "needs_review" : "scanned") as TAttachment["status"],
          ocrResult: result,
          overallConfidence: result.overallConfidence,
          errorMessage: undefined,
        };
      }) as TAttachment[];

      updateAttachments(updated);
      toast.success(`Extracted information from ${attachmentToScan.name}`);

      if (onOcrApply) {
        onOcrApply(updated);
      }
    } catch (error: unknown) {
      const message = getApiErrorMessage(error, "Failed to extract document via OCR.");

      const updated = attachmentsRef.current.map((att) => {
        if (att.id !== attachmentToScan.id) return att;
        return {
          ...att,
          status: "failed" as TAttachment["status"],
          errorMessage: message,
        };
      }) as TAttachment[];

      updateAttachments(updated);
      toast.error(getApiErrorMessage(error, `OCR failed for ${attachmentToScan.name}: ${message}`));
    }
  }

  async function handleFiles(files: File[], input?: HTMLInputElement) {
    if (files.length === 0) {
      return;
    }

    const maxFileSizeLabel = maxFileSizeBytes === undefined ? "" : formatFileSize(maxFileSizeBytes);
    const oversizedFiles = maxFileSizeBytes === undefined
      ? []
      : files.filter((file) => !isTransactionAttachmentWithinSizeLimit(file, maxFileSizeBytes));
    const sizeAcceptedFiles = maxFileSizeBytes === undefined
      ? files
      : files.filter((file) => isTransactionAttachmentWithinSizeLimit(file, maxFileSizeBytes));

    if (oversizedFiles.length > 0) {
      toast.error(
        `${oversizedFiles.map((file) => file.name).join(", ")} exceeds the ${maxFileSizeLabel} per-file limit and was not attached.`,
        { duration: 6000 },
      );
    }

    const isOcrUpload = enableOcr && uploadPurpose === PURPOSE_OCR;
    const typeAcceptedFiles = isOcrUpload ? sizeAcceptedFiles.filter(isSupportedOcrFile) : sizeAcceptedFiles;
    const unsupportedFiles = isOcrUpload ? sizeAcceptedFiles.filter((file) => !isSupportedOcrFile(file)) : [];

    let totalAttachmentSize = attachmentsRef.current.reduce((total, attachment) => total + (attachment.size ?? attachment.file?.size ?? 0), 0);
    const acceptedFiles = typeAcceptedFiles.filter((file) => {
      if (maxTotalFileSizeBytes !== undefined && totalAttachmentSize + file.size > maxTotalFileSizeBytes) return false;
      totalAttachmentSize += file.size;
      return true;
    });
    const totalLimitFiles = typeAcceptedFiles.filter((file) => !acceptedFiles.includes(file));

    if (totalLimitFiles.length > 0 && maxTotalFileSizeBytes !== undefined) {
      toast.error(`Attachments exceed the ${formatFileSize(maxTotalFileSizeBytes)} total limit. Remove a file or choose smaller files.`, { duration: 6000 });
    }

    if (unsupportedFiles.length > 0) {
      const unsupportedNames = unsupportedFiles.map((file) => file.name).join(", ");
      toast.error(
        `OCR supports PDF, JPEG, and PNG only. ${unsupportedNames} was not scanned. Choose Supporting Document to attach it without OCR.`,
        { duration: 6000 },
      );
    }

    if (acceptedFiles.length === 0) {
      if (input) input.value = "";
      return;
    }

    try {
      const nextAttachments = (await Promise.all(
        acceptedFiles.map(async (file) => ({
          dataUrl: await readFileAsDataUrl(file),
          id: `${file.name}-${file.lastModified}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
          lastModified: file.lastModified,
          name: file.name,
          size: file.size,
          type: file.type,
          purpose: enableOcr ? uploadPurpose : PURPOSE_SUPPORTING,
          status: enableOcr && uploadPurpose === PURPOSE_OCR ? "scanning" : undefined,
          file,
        })),
      )) as TAttachment[];

      const initialCombined = [...attachmentsRef.current, ...nextAttachments];
      updateAttachments(initialCombined);
      if (input) input.value = "";

      // If OCR is enabled and purpose is 'ocr', trigger scan for each new file concurrently
      if (enableOcr && uploadPurpose === PURPOSE_OCR && moduleCode) {
        await Promise.all(
          nextAttachments.map(async (newAtt) => {
            if (newAtt.file) {
              await processOcrScan(newAtt, newAtt.file);
            }
          }),
        );
      }
    } catch (error: unknown) {
      const message = getApiErrorMessage(error, "Unable to attach the selected file.");
      toast.error(message);
    }
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    await handleFiles(Array.from(input.files ?? []), input);
  }

  function handleDragOver(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = isReadonly ? "none" : "copy";
    if (!isReadonly) setIsDraggingFiles(true);
  }

  function handleDragLeave(event: DragEvent<HTMLButtonElement>) {
    const relatedTarget = event.relatedTarget;
    if (relatedTarget instanceof Node && event.currentTarget.contains(relatedTarget)) {
      return;
    }
    setIsDraggingFiles(false);
  }

  async function handleDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setIsDraggingFiles(false);
    if (isReadonly) return;

    await handleFiles(Array.from(event.dataTransfer.files));
  }

  async function handleRetryOcr(attachment: TAttachment) {
    if (!moduleCode) return;

    // Form values drop the File, so read it from the ref.
    let fileToScan = attachmentsRef.current.find((current) => current.id === attachment.id)?.file;
    if (!fileToScan && attachment.dataUrl) {
      fileToScan = await dataUrlToFile(attachment.dataUrl, attachment.name, attachment.type);
    }

    if (!fileToScan) {
      toast.error("Original file content unavailable for retry. Please re-upload.");
      return;
    }

    // Set to scanning
    const scanningList = attachmentsRef.current.map((att) =>
      att.id === attachment.id ? { ...att, status: "scanning", errorMessage: undefined } : att,
    ) as TAttachment[];
    updateAttachments(scanningList);

    await processOcrScan(attachment, fileToScan);
  }

  function handleRemoveAttachment(attachmentId: string) {
    if (selectedPreviewAttachment?.id === attachmentId) setSelectedPreviewAttachment(null);
    const remaining = attachmentsRef.current.filter((attachment) => attachment.id !== attachmentId);
    updateAttachments(remaining);
    // If an OCR doc was removed, re-evaluate OCR mapping
    if (enableOcr && onOcrApply) {
      onOcrApply(remaining);
    }
  }

  const uploadPurposeDescription = uploadPurpose === PURPOSE_OCR
    ? "Scans PDF, JPEG, or PNG via AWS Textract. HEIC and other formats can be attached as Supporting Documents without OCR."
    : "Attaches document as transaction evidence only. Will NOT extract data or alter form fields.";

  return (
    <section
      className={joinClasses(
        "min-w-0 font-sans",
        compact ? "" : "rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm shadow-darknavy/5 sm:p-5",
      )}
    >
      <div className={compact ? "space-y-3" : "space-y-4"}>
        {/* Purpose selection when OCR is enabled */}
        {enableOcr && !isReadonly ? (
          <div className={joinClasses("rounded-lg bg-offwhite/40", compact ? "px-1 py-1.5" : "border border-darknavy/10 px-2 py-2")}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <span className="text-xs font-bold text-darknavy uppercase tracking-wider">Upload Purpose</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setUploadPurpose(PURPOSE_OCR)}
                  className={joinClasses(
                    "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition",
                    uploadPurpose === PURPOSE_OCR
                      ? moduleAccentClassNames.button
                      : "border border-darknavy/10 bg-white text-darknavy/70 hover:bg-offwhite",
                  )}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  OCR Document
                </button>
                <button
                  type="button"
                  onClick={() => setUploadPurpose(PURPOSE_SUPPORTING)}
                  className={joinClasses(
                    "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition",
                    uploadPurpose === PURPOSE_SUPPORTING
                      ? moduleAccentClassNames.button
                      : "border border-darknavy/10 bg-white text-darknavy/70 hover:bg-offwhite",
                  )}
                >
                  <Paperclip className="h-3.5 w-3.5" />
                  Supporting Document
                </button>
              </div>
            </div>
            <p className="mt-1 text-xs text-darknavy/60">
              {uploadPurposeDescription}
            </p>
          </div>
        ) : null}

        {/* Upload Zone */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          disabled={isReadonly}
          className={joinClasses(
            "flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-darknavy/20 bg-offwhite/35 text-center transition font-sans text-darknavy",
            compact ? "min-h-20 gap-1 p-3" : "min-h-28 gap-2 p-5",
            isReadonly
              ? "cursor-not-allowed border-darknavy/20 bg-offwhite/35 opacity-60"
              : isDraggingFiles
                ? "border-skyblue bg-skyblue/10 ring-2 ring-skyblue/20"
                : "border-darknavy/20 bg-offwhite/35 hover:border-skyblue/55 hover:bg-skyblue/5",
          )}
        >
          <span
            className={joinClasses(
              "flex items-center justify-center rounded-full bg-skyblue/10 text-skyblue",
              compact ? "h-7 w-7" : "h-10 w-10",
            )}
          >
            {enableOcr && uploadPurpose === PURPOSE_OCR ? (
              <Sparkles className={compact ? "h-4 w-4" : "h-5 w-5"} aria-hidden="true" />
            ) : (
              <Upload className={compact ? "h-4 w-4" : "h-5 w-5"} aria-hidden="true" />
            )}
          </span>
          <span className={joinClasses("font-semibold text-darknavy", compact ? "text-xs" : "text-sm")}>
            {enableOcr && uploadPurpose === PURPOSE_OCR ? "Upload Document for OCR Extraction" : uploadTitle}
          </span>
          <span className={joinClasses("text-darknavy/55", compact ? "text-[10px]" : "text-xs")}>
            {isDraggingFiles
              ? "Drop files to add them"
              : enableOcr && uploadPurpose === PURPOSE_OCR
                ? "Drop or select multiple PDF, JPEG, or PNG invoice/receipt files."
                : "Drop or choose one or more supporting documents."}
          </span>
        </button>
        {maxFileSizeBytes !== undefined ? (
          <p className="text-xs text-darknavy/60">Maximum {formatFileSize(maxFileSizeBytes)} per file.</p>
        ) : null}
        <input
          ref={fileInputRef}
          id={inputId}
          name={inputName}
          type="file"
          multiple
          accept={enableOcr && uploadPurpose === PURPOSE_OCR ? "application/pdf,image/jpeg,image/png" : undefined}
          disabled={isReadonly}
          className="sr-only"
          onChange={handleFileChange}
        />

        {/* Attachments List */}
        <div className={compact ? "" : "rounded-lg border border-darknavy/10"}>
          <div
            className={joinClasses(
              "flex items-center justify-between border-b border-darknavy/10 font-semibold text-darknavy",
              compact ? "px-3 py-2 text-xs" : "px-4 py-3 text-sm",
            )}
          >
            <div className="flex items-center gap-2">
              <Paperclip className="h-4 w-4 text-skyblue" aria-hidden="true" />
              Attachments
              <span className="rounded-full border border-darknavy/10 px-2 py-0.5 text-xs font-medium text-darknavy/60">
                {attachmentList.length}
              </span>
            </div>
            {enableOcr && attachmentList.some((a) => a.purpose === PURPOSE_OCR) ? (
              <div className="flex items-center gap-2 text-xs font-normal text-darknavy/60">
                <span>OCR Docs: {attachmentList.filter((a) => a.purpose === PURPOSE_OCR).length}</span>
                <span>•</span>
                <span>Supporting: {attachmentList.filter((a) => a.purpose !== PURPOSE_OCR).length}</span>
              </div>
            ) : null}
          </div>

          {attachmentList.length > 0 ? (
            <ul className="divide-y divide-darknavy/10">
              {attachmentList.map((attachment) => {
                const isOcr = attachment.purpose === PURPOSE_OCR;
                const isScanning = attachment.status === "scanning";
                const isFailed = attachment.status === "failed";
                const isNeedsReview = attachment.status === "needs_review";
                const isScanned = attachment.status === "scanned";

                return (
                  <li key={attachment.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-offwhite text-darknavy/70">
                        {isOcr ? (
                          <Sparkles className="h-4 w-4 text-skyblue" aria-hidden="true" />
                        ) : (
                          <FileText className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setSelectedPreviewAttachment(attachmentsRef.current.find((current) => current.id === attachment.id) ?? attachment)}
                            className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-sm text-left text-sm font-semibold text-skyblue hover:text-darknavy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skyblue"
                            aria-label={`Preview ${attachment.name}`}
                            title="Click to preview"
                          >
                            <span className="truncate underline decoration-skyblue/60 underline-offset-2">{attachment.name}</span>
                            <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          </button>
                          {/* Purpose Badge */}
                          <span
                            className={joinClasses(
                              "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                              isOcr ? "bg-sky-100 text-sky-800" : "bg-slate-100 text-slate-700",
                            )}
                          >
                            {isOcr ? "OCR Document" : "Supporting"}
                          </span>

                          {/* Status Badge for OCR docs */}
                          {isOcr ? (
                            <>
                              {isScanning ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  Scanning...
                                </span>
                              ) : null}

                              {isScanned ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                  <CheckCircle className="h-3 w-3" />
                                  Scanned
                                  {formatConfidence(attachment.overallConfidence)}
                                </span>
                              ) : null}

                              {isNeedsReview ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                  <AlertTriangle className="h-3 w-3" />
                                  Needs Review
                                  {formatConfidence(attachment.overallConfidence)}
                                </span>
                              ) : null}

                              {isFailed ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                                  <AlertCircle className="h-3 w-3" />
                                  Extraction Failed
                                </span>
                              ) : null}
                            </>
                          ) : null}
                        </div>

                        <p className="text-xs text-darknavy/55">
                          {formatAttachmentSizeLabel(attachment)}
                          {attachment.type ? ` - ${attachment.type}` : ""}
                        </p>
                        {isFailed && attachment.errorMessage ? (
                          <p className="text-xs text-red-600 mt-0.5">{attachment.errorMessage}</p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                      {/* Review OCR Button */}
                      {isOcr && attachment.ocrResult ? (
                        <button
                          type="button"
                          onClick={() => setSelectedReviewAttachment(attachment)}
                          className="inline-flex items-center gap-1 rounded-md border border-darknavy/15 bg-white px-2.5 py-1 text-xs font-semibold text-darknavy transition hover:bg-offwhite"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-skyblue" />
                          Review OCR
                        </button>
                      ) : null}

                      {/* Retry OCR Button */}
                      {isOcr && isFailed && !isReadonly ? (
                        <button
                          type="button"
                          onClick={() => handleRetryOcr(attachment)}
                          className="inline-flex items-center gap-1 rounded-md border border-darknavy/15 bg-white px-2.5 py-1 text-xs font-semibold text-darknavy transition hover:bg-offwhite"
                          aria-label={`Retry extraction for ${attachment.name}`}
                        >
                          <RotateCw className="h-3.5 w-3.5 text-skyblue" />
                          Retry
                        </button>
                      ) : null}

                      {/* Download Button */}
                      {attachment.dataUrl ? (
                        <a
                          href={attachment.dataUrl}
                          download={attachment.name}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-darknavy/10 text-darknavy/70 transition hover:bg-offwhite"
                          aria-label={`Download ${attachment.name}`}
                        >
                          <Download className="h-4 w-4" aria-hidden="true" />
                        </a>
                      ) : null}

                      {/* Remove Button */}
                      {!isReadonly ? (
                        <button
                          type="button"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-50"
                          onClick={() => handleRemoveAttachment(attachment.id)}
                          aria-label={`Remove ${attachment.name}`}
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className={joinClasses("text-darknavy/55", compact ? "px-3 py-3 text-xs" : "px-4 py-5 text-sm")}>No files attached yet.</p>
          )}
        </div>
      </div>

      {/* Review Dialog */}
      <OcrReviewDialog
        attachment={selectedReviewAttachment}
        isOpen={Boolean(selectedReviewAttachment)}
        onClose={() => setSelectedReviewAttachment(null)}
      />
      <AttachmentPreviewDialog
        attachment={selectedPreviewAttachment}
        onClose={() => setSelectedPreviewAttachment(null)}
      />
    </section>
  );
}

function toPersistedAttachment<TAttachment extends TransactionAttachment>(attachment: TAttachment, preserveDataUrl: boolean) {
  const { file: _file, ...persistedAttachment } = attachment;
  if (attachment.file && !preserveDataUrl) {
    const { dataUrl: _dataUrl, ...metadataOnlyAttachment } = persistedAttachment;
    return metadataOnlyAttachment as TAttachment;
  }
  return persistedAttachment as TAttachment;
}

function formatAttachmentSizeLabel(attachment: TransactionAttachment) {
  if (attachment.sizeLabel) {
    return attachment.sizeLabel;
  }

  return formatFileSize(attachment.size ?? 0);
}

function isSupportedOcrFile(file: File) {
  const mimeType = file.type.toLowerCase();
  if (mimeType) {
    return OCR_SUPPORTED_MIME_TYPES.has(mimeType);
  }

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return OCR_SUPPORTED_EXTENSIONS.has(extension);
}

function formatConfidence(value: number | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? ` (${value.toFixed(0)}%)` : "";
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function dataUrlToFile(dataUrl: string, fileName: string, mimeType?: string): File {
  const parts = dataUrl.split(",");
  const mimeMatch = parts[0]?.match(/:(.*?);/);
  const resolvedMime = mimeType || (mimeMatch ? mimeMatch[1] : "application/octet-stream");
  const binaryString = atob(parts[1] || "");
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new File([bytes], fileName, { type: resolvedMime });
}
