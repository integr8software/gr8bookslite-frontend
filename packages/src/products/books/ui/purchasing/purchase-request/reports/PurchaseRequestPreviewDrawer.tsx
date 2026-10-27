"use client";

import { useEffect, useMemo, useRef, useState, type SyntheticEvent } from "react";
import type { PurchaseRequestRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { fetchAppOrigin } from "@gr8books/frontend/shared/services/app/AppOriginApi";
import {
  createPurchaseRequestCustomizeReportPreviewHtml,
  openPurchaseRequestCustomizedReportPdf,
} from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/reports/PurchaseRequestPdf";

type PurchaseRequestPreviewDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  record: PurchaseRequestRecord;
};

export function PurchaseRequestPreviewDrawer({ isOpen, onClose, record }: PurchaseRequestPreviewDrawerProps) {
  const previewResizeObserverRef = useRef<ResizeObserver | null>(null);
  const [qrOrigin, setQrOrigin] = useState<string | null>(null);
  const customizedPreviewHtml = useMemo(
    () =>
      qrOrigin === null && record.id !== "preview"
        ? ""
        : createPurchaseRequestCustomizeReportPreviewHtml(record, record.id === "preview" ? "" : (qrOrigin ?? "")),
    [qrOrigin, record],
  );

  useEffect(() => {
    if (!isOpen) return;

    if (record.id === "preview") {
      return;
    }

    let isCurrent = true;
    void fetchAppOrigin()
      .then((origin) => {
        if (isCurrent) setQrOrigin(origin);
      })
      .catch(() => {
        if (isCurrent) setQrOrigin(window.location.origin);
      });

    return () => {
      isCurrent = false;
    };
  }, [isOpen, record.id]);

  useEffect(() => () => previewResizeObserverRef.current?.disconnect(), []);

  const resizePreviewFrame = (event: SyntheticEvent<HTMLIFrameElement>) => {
    const iframe = event.currentTarget;
    const previewDocument = iframe.contentDocument;

    if (!previewDocument) return;

    previewResizeObserverRef.current?.disconnect();
    previewDocument.documentElement.style.overflow = "hidden";
    if (previewDocument.body) previewDocument.body.style.overflow = "hidden";

    const updateFrameHeight = () => {
      const documentHeight = Math.max(previewDocument.documentElement.scrollHeight, previewDocument.body?.scrollHeight ?? 0);
      iframe.style.height = `${documentHeight}px`;
    };

    updateFrameHeight();

    previewResizeObserverRef.current = new ResizeObserver(updateFrameHeight);
    previewResizeObserverRef.current.observe(previewDocument.documentElement);
    if (previewDocument.body) previewResizeObserverRef.current.observe(previewDocument.body);
  };

  return (
    <ReportPreviewDrawer
      className="purchase-request-preview-drawer"
      isOpen={isOpen}
      eyebrow="Purchasing document"
      title="Print Preview"
      description={
        record.id === "preview"
          ? "Save this purchase request to add a QR code that opens its PDF."
          : "Review the saved Customize Reports layout for this purchase request. The QR code opens its PDF."
      }
      onClose={onClose}
      onGeneratePdf={() => void openPurchaseRequestCustomizedReportPdf(record)}
    >
      <iframe
        title={`Customized preview for ${record.transNo}`}
        srcDoc={customizedPreviewHtml}
        scrolling="no"
        onLoad={resizePreviewFrame}
        className="min-h-190 w-full rounded-lg border border-darknavy/10 bg-slate-100"
      />
    </ReportPreviewDrawer>
  );
}
