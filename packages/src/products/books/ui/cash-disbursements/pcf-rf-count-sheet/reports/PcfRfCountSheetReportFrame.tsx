"use client";

import { useEffect, useRef, type SyntheticEvent } from "react";

/**
 * Shows a count sheet rendered with its Customized Reports layout. The frame never scrolls itself: it grows to the
 * report's height so the surrounding drawer or page is the only vertical scroller.
 */
export function PcfRfCountSheetReportFrame({ html, isReady, title }: { html: string; isReady: boolean; title: string }) {
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  useEffect(() => () => resizeObserverRef.current?.disconnect(), []);

  const fitFrameToReport = (event: SyntheticEvent<HTMLIFrameElement>) => {
    const iframe = event.currentTarget;
    const reportDocument = iframe.contentDocument;
    if (!reportDocument) return;

    resizeObserverRef.current?.disconnect();
    reportDocument.documentElement.style.overflow = "hidden";
    if (reportDocument.body) reportDocument.body.style.overflow = "hidden";

    const updateFrameHeight = () => {
      const reportHeight = Math.max(reportDocument.documentElement.scrollHeight, reportDocument.body?.scrollHeight ?? 0);
      iframe.style.height = `${reportHeight}px`;
    };
    updateFrameHeight();

    resizeObserverRef.current = new ResizeObserver(updateFrameHeight);
    resizeObserverRef.current.observe(reportDocument.documentElement);
    if (reportDocument.body) resizeObserverRef.current.observe(reportDocument.body);
  };

  if (!isReady) {
    return <p className="p-6 text-sm text-darknavy/60">Loading the Customized Reports layout…</p>;
  }

  return (
    <iframe
      title={title}
      srcDoc={html}
      onLoad={fitFrameToReport}
      className="block min-h-96 w-full rounded-lg border border-darknavy/10 bg-slate-100"
    />
  );
}
