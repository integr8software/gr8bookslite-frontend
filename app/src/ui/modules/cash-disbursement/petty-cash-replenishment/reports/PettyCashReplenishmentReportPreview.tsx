import {
  getPettyCashReplenishmentParticularsWithRemarksFallback,
  getPettyCashReplenishmentReportParticulars,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import type { PettyCashReplenishmentActionPageState } from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { ReportPreviewDrawer } from "@/app/src/ui/shared/reports/Reports";
import { formatCurrency } from "@/app/src/utils/currency.util";
import { formatDate } from "@/app/src/utils/date.util";

export function PettyCashReplenishmentReportPreview({
  isOpen,
  onClose,
  onGeneratePdf,
  page,
}: {
  isOpen: boolean;
  onClose: () => void;
  onGeneratePdf: () => void;
  page: PettyCashReplenishmentActionPageState;
}) {
  const reportParticulars = getPettyCashReplenishmentReportParticulars(page.values);
  const forRemarks = page.values.remarks.trim() || "-";

  return (
    <ReportPreviewDrawer
      isOpen={isOpen}
      eyebrow="Cash disbursement"
      title="Petty Cash Replenishment Preview"
      description="Review replenishment details and voucher entries before printing."
      onClose={onClose}
      onGeneratePdf={onGeneratePdf}
    >
      <article className="mx-auto min-w-[82rem] max-w-7xl bg-white p-12 text-darknavy shadow-sm">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-darknavy/55">Gr8Books</p>
          <h1 className="mt-2 text-2xl font-bold">Petty Cash Replenishment</h1>
          <p className="mt-1 text-sm text-darknavy/60">{page.values.transactionNo}</p>
        </div>
        <dl className="mt-10 grid grid-cols-3 gap-4 border-y border-darknavy/10 py-5">
          <div>
            <dt className="text-xs font-semibold uppercase text-darknavy/45">Party</dt>
            <dd className="mt-1 font-semibold">{page.values.partyName}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-darknavy/45">Document Date</dt>
            <dd className="mt-1 font-semibold">{formatDate(page.values.documentDate)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-darknavy/45">Total Amount</dt>
            <dd className="mt-1 font-semibold">{formatCurrency(page.totals.totalAmount)}</dd>
          </div>
        </dl>
        <dl className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <dt className="text-xs font-semibold uppercase text-darknavy/45">Particulars</dt>
            <dd className="mt-1 whitespace-pre-line font-semibold">{reportParticulars}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-darknavy/45">For</dt>
            <dd className="mt-1 whitespace-pre-line font-semibold">{forRemarks}</dd>
          </div>
        </dl>
        <div className="mt-8 overflow-hidden rounded-md border border-darknavy/10">
          <table className="w-full text-sm">
            <thead className="bg-offwhite">
              <tr>
                <th className="px-3 py-2 text-left">Petty Cash Voucher No</th>
                <th className="px-3 py-2 text-left">Date</th>
                <th className="px-3 py-2 text-left">Employee Code</th>
                <th className="px-3 py-2 text-left">Employee Name</th>
                <th className="px-3 py-2 text-right">Amount</th>
                <th className="px-3 py-2 text-right">Net of VAT</th>
                <th className="px-3 py-2 text-left">VAT Type</th>
                <th className="px-3 py-2 text-right">VAT Rate</th>
                <th className="px-3 py-2 text-right">VAT Amount</th>
                <th className="px-3 py-2 text-left">EWT Code</th>
                <th className="px-3 py-2 text-right">EWT Rate</th>
                <th className="px-3 py-2 text-right">EWT Amount</th>
                <th className="px-3 py-2 text-left">Particulars</th>
              </tr>
            </thead>
            <tbody>
              {page.values.entries.map((entry) => (
                <tr key={entry.id} className="border-t border-darknavy/10">
                  <td className="px-3 py-2">{entry.pettyCashNo}</td>
                  <td className="px-3 py-2">{formatDate(entry.pettyCashDate)}</td>
                  <td className="px-3 py-2">{entry.employeeCode || entry.supplierCode || ""}</td>
                  <td className="px-3 py-2">{entry.employee || entry.supplierName || ""}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatCurrency(Number(entry.amount?.replace(/,/g, "")) || 0)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatCurrency(Number(entry.netAmount?.replace(/,/g, "") ?? entry.amount?.replace(/,/g, "")) || 0)}</td>
                  <td className="px-3 py-2">{entry.vatType || ""}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{entry.vatPercent || "0%"}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatCurrency(Number(entry.vatAmount?.replace(/,/g, "")) || 0)}</td>
                  <td className="px-3 py-2">{entry.ewtCode || ""}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{entry.ewtPercent || "0%"}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatCurrency(Number(entry.ewtAmount?.replace(/,/g, "")) || 0)}</td>
                  <td className="px-3 py-2">
                    {getPettyCashReplenishmentParticularsWithRemarksFallback(entry.particulars || entry.remarks, page.values.remarks)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-8 whitespace-pre-line text-sm text-darknavy/60">Remarks: {forRemarks}</p>
      </article>
    </ReportPreviewDrawer>
  );
}
