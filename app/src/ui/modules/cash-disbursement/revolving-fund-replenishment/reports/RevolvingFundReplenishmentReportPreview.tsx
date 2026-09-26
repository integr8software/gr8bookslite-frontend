import Image from "next/image";
import {
  calculateRevolvingFundReplenishmentReportTotals,
  getRevolvingFundReplenishmentParticularsWithRemarksFallback,
  getRevolvingFundReplenishmentReportEntries,
} from "@/app/src/data/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentData";
import type { RevolvingFundReplenishmentActionPageState } from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import type { FormSignatoryRow } from "@/app/src/types/modules/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@/app/src/types/workspace/WorkspaceCompanyTypes";
import { ReportPreviewDrawer } from "@/app/src/ui/shared/reports/Reports";
import { formatCurrency } from "@/app/src/utils/currency.util";
import { formatDate } from "@/app/src/utils/date.util";

export function RevolvingFundReplenishmentReportPreview({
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
  page: RevolvingFundReplenishmentActionPageState;
  signatories: FormSignatoryRow[];
  company?: WorkspaceCompanyRecord;
}) {
  const reportEntries = getRevolvingFundReplenishmentReportEntries(page.values.entries);
  const reportTotals = calculateRevolvingFundReplenishmentReportTotals(reportEntries);

  return (
    <ReportPreviewDrawer
      isOpen={isOpen}
      eyebrow="Cash disbursement"
      title="Revolving Fund Replenishment Preview"
      description="Review replenishment details and voucher entries before printing."
      onClose={onClose}
      onGeneratePdf={onGeneratePdf}
    >
      <article className="mx-auto w-[1120px] max-w-none rounded-lg border border-darknavy/10 bg-white p-8 text-darknavy shadow-lg shadow-darknavy/10 sm:p-10">
        <header className="grid grid-cols-[5rem_1fr_5rem] items-center border-b border-darknavy/40 pb-3 text-center">
          <div className="flex h-16 items-center justify-start">
            {company?.logoUrl && (
              <Image
                src={company.logoUrl}
                width={64}
                height={64}
                unoptimized
                alt="Company logo"
                className="max-h-16 w-auto object-contain"
              />
            )}
          </div>
          <div>
            <div className="font-bold uppercase">{company?.name || "[COMPANY NAME]"}</div>
            <div className="text-xs">VAT REG TIN: {company?.tin || ""}</div>
            <div className="text-xs">{company?.address || "[Address]"}</div>
            <div className="text-xs">Telephone No. {company?.contactNumber || ""}</div>
          </div>
          <div />
        </header>
        <h1 className="mt-2 text-center text-xl font-bold uppercase">Revolving Fund Replenishment Report</h1>
        <section className="mt-5 overflow-hidden rounded border border-skyblue/30 bg-skyblue/5 text-sm">
          <div className="grid grid-cols-[1fr_auto_1fr] border-b border-skyblue/20 px-3 py-1">
            <div>
              <span className="font-semibold">Custodian Name:</span> {page.values.partyName}
            </div>
            <div />
            <div className="text-right">
              <span className="font-semibold">Date:</span> {formatDate(page.values.documentDate)}
            </div>
          </div>
          <div className="min-h-7 px-3 py-1">
            <span className="font-semibold">Remarks:</span> {page.values.remarks}
          </div>
        </section>
        <div className="mt-4 overflow-hidden rounded border border-skyblue/30">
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
              <col className="w-[14%]" />
            </colgroup>
            <thead>
              <tr className="bg-skyblue/15">
                <th className="border border-darknavy/70 px-2 py-2 text-left">RF Date</th>
                <th className="border border-darknavy/70 px-2 py-2 text-left">RF No.</th>
                <th className="border border-darknavy/70 px-2 py-2 text-left">Supplier/Payee Name</th>
                <th className="border border-darknavy/70 px-2 py-2 text-left">Disbursement Type</th>
                <th className="border border-darknavy/70 px-2 py-2 text-right">Gross Amount</th>
                <th className="border border-darknavy/70 px-2 py-2 text-right">Net of VAT</th>
                <th className="border border-darknavy/70 px-2 py-2 text-right">VAT Amount</th>
                <th className="border border-darknavy/70 px-2 py-2 text-right">EWT Amount</th>
                <th className="border border-darknavy/70 px-2 py-2 text-left">Particulars</th>
              </tr>
            </thead>
            <tbody>
              {reportEntries.map((entry) => (
                <tr key={entry.id} className="odd:bg-white even:bg-offwhite/45">
                  <td className="border border-darknavy/70 px-2 py-1">{formatDate(entry.revolvingFundDate)}</td>
                  <td className="border border-darknavy/70 px-2 py-1">{entry.revolvingFundNo}</td>
                  <td className="border border-darknavy/70 px-2 py-1">{entry.supplierName || ""}</td>
                  <td className="border border-darknavy/70 px-2 py-1">{entry.disbursementType || ""}</td>
                  <td className="border border-darknavy/70 px-2 py-1 text-right tabular-nums">
                    {formatCurrency(Number(entry.amount?.replace(/,/g, "")) || 0)}
                  </td>
                  <td className="border border-darknavy/70 px-2 py-1 text-right tabular-nums">
                    {formatCurrency(Number(entry.netAmount?.replace(/,/g, "") ?? entry.amount?.replace(/,/g, "")) || 0)}
                  </td>
                  <td className="border border-darknavy/70 px-2 py-1 text-right tabular-nums">
                    {formatCurrency(Number(entry.vatAmount?.replace(/,/g, "")) || 0)}
                  </td>
                  <td className="border border-darknavy/70 px-2 py-1 text-right tabular-nums">
                    {formatCurrency(Number(entry.ewtAmount?.replace(/,/g, "")) || 0)}
                  </td>
                  <td className="border border-darknavy/70 px-2 py-1">
                    {getRevolvingFundReplenishmentParticularsWithRemarksFallback(entry.particulars || entry.remarks, page.values.remarks)}
                  </td>
                </tr>
              ))}
              <tr className="bg-skyblue/15 font-bold">
                <td className="border border-darknavy/70 px-2 py-1 text-right" colSpan={4}>
                  TOTAL
                </td>
                <td className="border border-darknavy/70 px-2 py-1 text-right">{formatCurrency(reportTotals.grossAmount)}</td>
                <td className="border border-darknavy/70 px-2 py-1 text-right">{formatCurrency(reportTotals.netAmount)}</td>
                <td className="border border-darknavy/70 px-2 py-1 text-right">{formatCurrency(reportTotals.vatAmount)}</td>
                <td className="border border-darknavy/70 px-2 py-1 text-right">{formatCurrency(reportTotals.ewtAmount)}</td>
                <td className="border border-darknavy/70 px-2 py-1" />
              </tr>
            </tbody>
          </table>
        </div>
        {signatories.length > 0 && (
          <div className="mt-8 grid gap-4" style={{ gridTemplateColumns: `repeat(${signatories.length}, minmax(0, 1fr))` }}>
            {signatories.map((signatory) => (
              <div key={signatory.id} className="rounded border border-skyblue/30 p-3 text-sm">
                <div className="mb-5">{signatory.label}:</div>
                {signatory.signaturePreview ? (
                  <Image
                    className="mx-auto mb-1 h-10 w-32 object-contain"
                    src={signatory.signaturePreview}
                    width={128}
                    height={40}
                    unoptimized
                    alt=""
                  />
                ) : (
                  <div className="h-10" />
                )}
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
