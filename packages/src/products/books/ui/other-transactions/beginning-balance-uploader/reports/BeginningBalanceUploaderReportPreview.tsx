import { formatBeginningBalanceAmount } from "@gr8books/frontend/products/books/data/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderData";
import type { useBeginningBalanceUploaderActionPage } from "@gr8books/frontend/products/books/hooks/other-transactions/beginning-balance-uploader/useBeginningBalanceUploaderActionPage";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { formatDate } from "@gr8books/frontend/shared/utils/date.util";

export function BeginningBalanceUploaderReportPreview({
  isOpen,
  onClose,
  onGeneratePdf,
  page,
}: {
  isOpen: boolean;
  onClose: () => void;
  onGeneratePdf: () => void;
  page: ReturnType<typeof useBeginningBalanceUploaderActionPage>;
}) {
  const isBalanced = page.totals.variance < 0.001;

  return (
    <ReportPreviewDrawer
      isOpen={isOpen}
      eyebrow="Other transactions"
      title="Beginning Balance Preview"
      description="Review opening ledger entries before generating official document."
      onClose={onClose}
      onGeneratePdf={onGeneratePdf}
    >
      <article className="mx-auto min-w-[70rem] max-w-6xl bg-white p-10 text-darknavy shadow-sm">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-darknavy/55">
            Gr8Books
          </p>
          <h1 className="mt-2 text-2xl font-bold">Beginning Balance Uploader</h1>
          <p className="mt-1 text-sm font-semibold text-skyblue">
            {page.values.transactionNumber}
          </p>
        </div>

        <dl className="mt-8 grid grid-cols-4 gap-4 border-y border-darknavy/10 py-4 text-sm">
          <div>
            <dt className="text-xs font-semibold uppercase text-darknavy/45">BB Date</dt>
            <dd className="mt-1 font-semibold">{formatDate(page.values.documentDate)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-darknavy/45">Currency</dt>
            <dd className="mt-1 font-semibold">
              {page.values.currencyType} (Rate: {page.values.currencyRate})
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-darknavy/45">Status</dt>
            <dd className="mt-1 font-semibold">{page.values.status}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-darknavy/45">Total Balanced Amount</dt>
            <dd className="mt-1 font-semibold">{formatBeginningBalanceAmount(page.totals.debit)}</dd>
          </div>
        </dl>

        <div className="mt-6 overflow-hidden rounded-md border border-darknavy/10">
          <table className="w-full text-sm">
            <thead className="bg-offwhite text-left font-semibold text-darknavy">
              <tr>
                <th className="px-3 py-2 text-center w-10">#</th>
                <th className="px-3 py-2">Account Code</th>
                <th className="px-3 py-2">Account Title</th>
                <th className="px-3 py-2">Party Name</th>
                <th className="px-3 py-2">Particulars</th>
                <th className="px-3 py-2 text-right">Debit</th>
                <th className="px-3 py-2 text-right">Credit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-darknavy/10">
              {page.values.rows.map((row, index) => (
                <tr key={row.id}>
                  <td className="px-3 py-2 text-center text-darknavy/60">{index + 1}</td>
                  <td className="px-3 py-2 font-mono text-xs">{row.accntCode || "-"}</td>
                  <td className="px-3 py-2 font-medium">{row.accntTitle || "-"}</td>
                  <td className="px-3 py-2">{row.partyName || "-"}</td>
                  <td className="px-3 py-2 text-darknavy/70">{row.particulars || "-"}</td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {row.debit ? formatBeginningBalanceAmount(Number(row.debit.replace(/,/g, "")) || 0) : "-"}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {row.credit ? formatBeginningBalanceAmount(Number(row.credit.replace(/,/g, "")) || 0) : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-darknavy/20 bg-offwhite/50 font-semibold">
              <tr>
                <td colSpan={5} className="px-3 py-2.5 text-right">
                  TOTALS
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums">
                  {formatBeginningBalanceAmount(page.totals.debit)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums">
                  {formatBeginningBalanceAmount(page.totals.credit)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-6 flex items-center justify-between text-sm">
          <p className="text-darknavy/60">
            <span className="font-semibold text-darknavy">Remarks: </span>
            {page.values.remarks || "None"}
          </p>
          <p className={`font-semibold ${isBalanced ? "text-emerald-700" : "text-coralpink"}`}>
            Variance: {formatBeginningBalanceAmount(page.totals.variance)}
          </p>
        </div>
      </article>
    </ReportPreviewDrawer>
  );
}
