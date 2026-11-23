/** Shows a count sheet rendered with its Customized Reports layout. */
export function PcfRfCountSheetReportFrame({ html, isReady, title }: { html: string; isReady: boolean; title: string }) {
  if (!isReady) {
    return <p className="p-6 text-sm text-darknavy/60">Loading the Customized Reports layout…</p>;
  }

  return <iframe title={title} srcDoc={html} className="h-[80vh] min-h-[720px] w-full border-0 bg-white" />;
}
