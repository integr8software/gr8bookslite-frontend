"use client";

import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { OcrMaintenanceHref } from "@gr8books/frontend/products/books/constants/system-administration/ocr-maintenance/OcrMaintenanceConstants";

export function OcrMaintenanceNotFound() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-darknavy/10 bg-white p-12 text-center shadow-sm">
      <div className="rounded-full bg-darknavy/5 p-4 text-darknavy/40">
        <FileQuestion className="h-8 w-8" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-darknavy">
        OCR Configuration Not Found
      </h2>
      <p className="mt-1 max-w-md text-xs text-darknavy/60">
        The requested OCR document configuration could not be found for the active company.
      </p>
      <Link
        href={OcrMaintenanceHref}
        className="mt-6 inline-flex items-center gap-2 rounded-md bg-darknavy px-4 py-2 text-xs font-semibold text-white hover:bg-darknavy/90"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to OCR Maintenance
      </Link>
    </div>
  );
}
