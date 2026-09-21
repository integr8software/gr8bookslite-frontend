import Image from "next/image";
import {
  calculatePettyCashReplenishmentReportTotals,
  getPettyCashReplenishmentReportEntryCashReleased,
  getPettyCashReplenishmentParticularsWithRemarksFallback,
  getPettyCashReplenishmentReportEntries,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import type { PettyCashReplenishmentActionPageState } from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { FormSignatoryRow } from "@/app/src/types/modules/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@/app/src/types/workspace/WorkspaceCompanyTypes";
import { ReportPreviewDrawer } from "@/app/src/ui/shared/reports/Reports";
import { formatCurrency } from "@/app/src/utils/currency.util";
import { formatDate } from "@/app/src/utils/date.util";

export function PettyCashReplenishmentReportPreview({
  isOpen,
  onClose,
  onGeneratePdf,
  page,
  signatories,
  company,
}: {
  isOpen: boolean;
  onClose: () => void;
  onGeneratePdf: () => void;
  page: PettyCashReplenishmentActionPageState;
  signatories: FormSignatoryRow[];
  company?: WorkspaceCompanyRecord;
}) {
  const reportEntries = getPettyCashReplenishmentReportEntries(page.values.entries);
  const reportTotals = calculatePettyCashReplenishmentReportTotals(reportEntries);

  return (
    <ReportPreviewDrawer
      isOpen={isOpen}
      eyebrow="Cash disbursement"
      title="Petty Cash Replenishment Preview"
      description="Review replenishment details and voucher entries before printing."
      onClose={onClose}
      onGeneratePdf={onGeneratePdf}
    >
      <article className="mx-auto min-w-[82rem] max-w-7xl bg-white p-10 text-darknavy shadow-sm">
        <header className="grid grid-cols-[5rem_1fr_5rem] items-center text-center">
          <div className="flex h-16 items-center justify-start">
            {company?.logoUrl && <Image src={company.logoUrl} width={64} height={64} unoptimized alt="Company logo" className="max-h-16 w-auto object-contain" />}
          </div>
          <div>
            <div className="font-bold uppercase">{company?.name || "[COMPANY NAME]"}</div>
            <div className="text-xs">VAT REG TIN: {company?.tin || ""}</div>
            <div className="text-xs">{company?.address || "[Address]"}</div>
            <div className="text-xs">Telephone No. {company?.contactNumber || ""}</div>
          </div>
          <div />
        </header>
        <h1 className="mt-2 text-center text-xl font-bold uppercase">Petty Cash Replenishment Report</h1>
        <section className="mt-5 border border-darknavy/70 text-sm">
          <div className="grid grid-cols-[1fr_auto_1fr] border-b border-darknavy/70 px-3 py-1">
            <div><span className="font-semibold">Custodian Name:</span> {page.values.partyName}</div>
            <div />
            <div className="text-right"><span className="font-semibold">Date:</span> {formatDate(page.values.documentDate)}</div>
          </div>
          <div className="min-h-7 px-3 py-1"><span className="font-semibold">Remarks:</span> {page.values.remarks}</div>
        </section>
        <div className="mt-4 overflow-hidden border border-darknavy/70">
          <table className="w-full table-fixed text-xs">
            <colgroup>
              <col className="w-[7%]" />
              <col className="w-[8%]" />
              <col className="w-[18%]" />
              <col className="w-[13%]" />
              <col className="w-[9%]" />
              <col className="w-[9%]" />
            <col className="w-[9%]" />
            <col className="w-[9%]" />
            <col className="w-[9%]" />
            <col className="w-[14%]" />
            </colgroup>
            <thead>
              <tr className="bg-offwhite">
                <th className="border border-darknavy/70 px-2 py-2 text-left">PCV Date</th>
                <th className="border border-darknavy/70 px-2 py-2 text-left">PCV No.</th>
                <th className="border border-darknavy/70 px-2 py-2 text-left">Supplier/Payee Name</th>
                <th className="border border-darknavy/70 px-2 py-2 text-left">Disbursement Type</th>
                <th className="border border-darknavy/70 px-2 py-2 text-right">Gross Amount</th>
                <th className="border border-darknavy/70 px-2 py-2 text-right">Net of VAT</th>
                <th className="border border-darknavy/70 px-2 py-2 text-right">VAT Amount</th>
                <th className="border border-darknavy/70 px-2 py-2 text-right">EWT Amount</th>
                <th className="border border-darknavy/70 px-2 py-2 text-right">Cash Released</th>
                <th className="border border-darknavy/70 px-2 py-2 text-left">Particulars</th>
              </tr>
            </thead>
            <tbody>
              {reportEntries.map((entry) => (
                <tr key={entry.id}>
                  <td className="border border-darknavy/70 px-2 py-1">{formatDate(entry.pettyCashDate)}</td>
                  <td className="border border-darknavy/70 px-2 py-1">{entry.pettyCashNo}</td>
                  <td className="border border-darknavy/70 px-2 py-1">{entry.supplierName || ""}</td>
                  <td className="border border-darknavy/70 px-2 py-1">{entry.disbursementType || ""}</td>
                  <td className="border border-darknavy/70 px-2 py-1 text-right tabular-nums">{formatCurrency(Number(entry.amount?.replace(/,/g, "")) || 0)}</td>
                  <td className="border border-darknavy/70 px-2 py-1 text-right tabular-nums">{formatCurrency(Number(entry.netAmount?.replace(/,/g, "") ?? entry.amount?.replace(/,/g, "")) || 0)}</td>
                  <td className="border border-darknavy/70 px-2 py-1 text-right tabular-nums">{formatCurrency(Number(entry.vatAmount?.replace(/,/g, "")) || 0)}</td>
                  <td className="border border-darknavy/70 px-2 py-1 text-right tabular-nums">{formatCurrency(Number(entry.ewtAmount?.replace(/,/g, "")) || 0)}</td>
                  <td className="border border-darknavy/70 px-2 py-1 text-right tabular-nums">{formatCurrency(getPettyCashReplenishmentReportEntryCashReleased(entry))}</td>
                  <td className="border border-darknavy/70 px-2 py-1">{getPettyCashReplenishmentParticularsWithRemarksFallback(entry.particulars || entry.remarks, page.values.remarks)}</td>
                </tr>
              ))}
              <tr className="font-bold">
                <td className="border border-darknavy/70 px-2 py-1" colSpan={4} />
                <td className="border border-darknavy/70 px-2 py-1 text-right">{formatCurrency(reportTotals.grossAmount)}</td>
                <td className="border border-darknavy/70 px-2 py-1 text-right">{formatCurrency(reportTotals.netAmount)}</td>
                <td className="border border-darknavy/70 px-2 py-1 text-right">{formatCurrency(reportTotals.vatAmount)}</td>
                <td className="border border-darknavy/70 px-2 py-1 text-right">{formatCurrency(reportTotals.ewtAmount)}</td>
                <td className="border border-darknavy/70 px-2 py-1 text-right">{formatCurrency(reportTotals.replenishmentAmount)}</td>
                <td className="border border-darknavy/70 px-2 py-1" />
              </tr>
            </tbody>
          </table>
        </div>
        <dl className="mt-4 ml-auto grid max-w-sm grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-sm">
          <dt>Total Gross Expenses</dt><dd className="text-right tabular-nums">{formatCurrency(reportTotals.grossAmount)}</dd>
          <dt>Total Net of VAT</dt><dd className="text-right tabular-nums">{formatCurrency(reportTotals.netAmount)}</dd>
          <dt>Total VAT</dt><dd className="text-right tabular-nums">{formatCurrency(reportTotals.vatAmount)}</dd>
          <dt>Total EWT</dt><dd className="text-right tabular-nums">{formatCurrency(reportTotals.ewtAmount)}</dd>
          <dt className="font-bold">Replenishment Amount</dt><dd className="text-right font-bold tabular-nums">{formatCurrency(reportTotals.replenishmentAmount)}</dd>
        </dl>
        {signatories.length > 0 && (
          <div className="mt-8 grid gap-4" style={{ gridTemplateColumns: `repeat(${signatories.length}, minmax(0, 1fr))` }}>
            {signatories.map((signatory) => (
              <div key={signatory.id} className="border border-darknavy/70 p-3 text-sm">
                <div className="mb-5">{signatory.label}:</div>
                {signatory.signaturePreview ? <Image className="mx-auto mb-1 h-10 w-32 object-contain" src={signatory.signaturePreview} width={128} height={40} unoptimized alt="" /> : <div className="h-10" />}
                <div className="font-semibold">{signatory.name}</div>
                <div>{signatory.position}</div>
              </div>
            ))}
          </div>
        )}
      </article>
    </ReportPreviewDrawer>
  );
}
