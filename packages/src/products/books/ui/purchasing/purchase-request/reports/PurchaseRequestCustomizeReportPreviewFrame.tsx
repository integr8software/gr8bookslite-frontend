"use client";

import { useEffect, useMemo, useRef, useState, type SyntheticEvent } from "react";
import type { PurchaseRequestRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import { fetchAppOrigin } from "@gr8books/frontend/shared/services/app/AppOriginApi";
import { createPurchaseRequestCustomizeReportPreviewHtml } from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/reports/PurchaseRequestPdf";

type PurchaseRequestCustomizeReportPreviewFrameProps = {
  active: boolean;
  className?: string;
  record: PurchaseRequestRecord;
};

export function PurchaseRequestCustomizeReportPreviewFrame({ active, className, record }: PurchaseRequestCustomizeReportPreviewFrameProps) {
  const previewResizeObserverRef = useRef<ResizeObserver | null>(null);
  const [qrOrigin, setQrOrigin] = useState<string | null>(null);
  const customizedPreviewHtml = useMemo(
    () => qrOrigin === null ? "" : createPurchaseRequestCustomizeReportPreviewHtml(record, qrOrigin),
    [qrOrigin, record],
  );

  useEffect(() => {
    if (!active) return;

    if (record.id === "preview") {
      setQrOrigin("");
      return;
    }

    let isCurrent = true;
    setQrOrigin(null);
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
  }, [active, record.id]);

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
    <iframe
      title={`Customized preview for ${record.transNo}`}
      srcDoc={customizedPreviewHtml}
      scrolling="no"
      onLoad={resizePreviewFrame}
      className={className ?? "min-h-190 w-full rounded-lg border border-darknavy/10 bg-slate-100"}
    />
  );
}
