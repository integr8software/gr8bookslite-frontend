import Image from "next/image";
import toast from "react-hot-toast";
import { formatAccountsPayableVoucherAmountInWords } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { createPettyCashReplenishmentCustomizedReportData } from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentCustomizedReportData";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { useCurrentCustomizedReportLayout } from "@/app/src/hooks/modules/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import { createCustomizedReportPreviewHtml, getCustomizedReportPreviewHeight, openCustomizedReportPdf } from "@/app/src/services/modules/system-administration/customized-reports/CustomizeReportRuntime";
import {
  calculatePettyCashReplenishmentReportTotals,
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
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const companyId = useAppStore((state) => state.activeCompanyId);
  const currentLayout = useCurrentCustomizedReportLayout("PCR", isOpen, branchUnitId, companyId);
  if (currentLayout.status !== "unconfigured") {
    const data = createPettyCashReplenishmentCustomizedReportData(page.values, company, signatories);
    return (
      <ReportPreviewDrawer isOpen={isOpen} eyebrow="Cash disbursement" title="Petty Cash Replenishment Preview"
        description="Review the saved Customized Reports layout." onClose={onClose}
        onGeneratePdf={currentLayout.status === "saved" ? () => {
          void openCustomizedReportPdf(currentLayout.layout, data, `PCR-${page.values.transactionNo || "draft"}`)
            .catch(() => toast.error("Unable to generate the customized replenishment PDF."));
        } : undefined}>
        {currentLayout.status === "saved"
          ? <iframe title={`Customized replenishment preview for ${page.values.transactionNo || "draft"}`}
              srcDoc={createCustomizedReportPreviewHtml(currentLayout.layout, data)}
              height={getCustomizedReportPreviewHeight(currentLayout.layout, data.items.length)}
              scrolling="no"
              className="w-full rounded-lg border border-darknavy/10 bg-slate-100" />
          : <p className="p-6 text-sm text-darknavy">{currentLayout.status === "loading"
            ? "Loading the current report layout…"
            : "Unable to load the current report layout. Reopen the preview to try again."}</p>}
      </ReportPreviewDrawer>
    );
  }

  return (
    <ReportPreviewDrawer
      isOpen={isOpen}
      eyebrow="Cash disbursement"
      title="Petty Cash Replenishment Preview"
      description="No saved layout exists for this branch. Showing the standard report."
      onClose={onClose}
      onGeneratePdf={onGeneratePdf}
    >
      <article className="mx-auto w-[1120px] bg-white p-8 text-darknavy shadow-sm">
        <header className="grid grid-cols-[150px_1fr] items-center gap-5 border-b border-darknavy/40 pb-3">
          <div className="flex h-16 items-center justify-start">
            {company?.logoUrl && <Image src={company.logoUrl} width={64} height={64} unoptimized alt="Company logo" className="max-h-16 w-auto object-contain" />}
            {!company?.logoUrl && <span className="text-xl font-bold text-skyblue">{company?.name || "Company"}</span>}
          </div>
          <div>
            <div className="font-bold uppercase">{company?.name || "Company name"}</div>
            {company?.address && <div className="text-xs">{company.address}</div>}
            {company?.tin && <div className="text-xs">VAT REG TIN: {company.tin}</div>}
            {company?.contactNumber && <div className="text-xs">Telephone No. {company.contactNumber}</div>}
          </div>
        </header>
        <h1 className="mt-5 text-center text-2xl font-bold uppercase">Petty Cash Replenishment Report</h1>
        <section className="mt-5 rounded border border-skyblue/30 bg-skyblue/5 text-sm">
          <div className="grid grid-cols-[1fr_auto] border-b border-skyblue/20 px-3 py-1">
            <div><span className="font-semibold">Custodian Name:</span> {page.values.partyName}</div>
            <div className="text-right"><span className="font-semibold">Date:</span> {formatDate(page.values.documentDate)}</div>
          </div>
          <div className="border-b border-skyblue/20 px-3 py-1"><span className="font-semibold">Petty Cash Fund:</span> {page.values.accountTitle || page.values.accountCode || "—"}</div>
          <div className="min-h-7 px-3 py-1"><span className="font-semibold">Remarks:</span> {page.values.remarks}</div>
        </section>
        <div className="mt-4 overflow-hidden border border-skyblue/30">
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
                <th className="border border-darknavy/70 px-2 py-2 text-left">PCV Date</th>
                <th className="border border-darknavy/70 px-2 py-2 text-left">PCV No.</th>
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
                <tr key={entry.id}>
                  <td className="border border-darknavy/70 px-2 py-1">{formatDate(entry.pettyCashDate)}</td>
                  <td className="border border-darknavy/70 px-2 py-1">{entry.pettyCashNo}</td>
                  <td className="border border-darknavy/70 px-2 py-1">{entry.supplierName || ""}</td>
                  <td className="border border-darknavy/70 px-2 py-1">{entry.disbursementType || ""}</td>
                  <td className="border border-darknavy/70 px-2 py-1 text-right tabular-nums">{formatCurrency(Number(entry.amount?.replace(/,/g, "")) || 0)}</td>
                  <td className="border border-darknavy/70 px-2 py-1 text-right tabular-nums">{formatCurrency(Number(entry.netAmount?.replace(/,/g, "") ?? entry.amount?.replace(/,/g, "")) || 0)}</td>
                  <td className="border border-darknavy/70 px-2 py-1 text-right tabular-nums">{formatCurrency(Number(entry.vatAmount?.replace(/,/g, "")) || 0)}</td>
                  <td className="border border-darknavy/70 px-2 py-1 text-right tabular-nums">{formatCurrency(Number(entry.ewtAmount?.replace(/,/g, "")) || 0)}</td>
                  <td className="border border-darknavy/70 px-2 py-1">{getPettyCashReplenishmentParticularsWithRemarksFallback(entry.particulars || entry.remarks, page.values.remarks)}</td>
                </tr>
              ))}
              <tr className="bg-skyblue/15 font-bold">
                <td className="border border-darknavy/70 px-2 py-1 text-right" colSpan={4}>TOTAL</td>
                <td className="border border-darknavy/70 px-2 py-1 text-right">{formatCurrency(reportTotals.grossAmount)}</td>
                <td className="border border-darknavy/70 px-2 py-1 text-right">{formatCurrency(reportTotals.netAmount)}</td>
                <td className="border border-darknavy/70 px-2 py-1 text-right">{formatCurrency(reportTotals.vatAmount)}</td>
                <td className="border border-darknavy/70 px-2 py-1 text-right">{formatCurrency(reportTotals.ewtAmount)}</td>
                <td className="border border-darknavy/70 px-2 py-1" />
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-5 grid grid-cols-[1fr_300px] items-start gap-8 text-sm">
          <div><div className="font-bold">Amount in Words:</div><div className="mt-1">{formatAccountsPayableVoucherAmountInWords(reportTotals.grossAmount, page.values.currency)}</div></div>
          <dl className="overflow-hidden rounded border border-skyblue/30">
            <ReportTotal label="Total Gross Amount" value={formatCurrency(reportTotals.grossAmount, page.values.currency)} />
            <ReportTotal label="VAT Amount" value={formatCurrency(reportTotals.vatAmount, page.values.currency)} />
            <ReportTotal label="EWT Amount" value={formatCurrency(reportTotals.ewtAmount, page.values.currency)} />
            <ReportTotal label="Total Replenishment Amount" value={formatCurrency(reportTotals.replenishmentAmount, page.values.currency)} strong />
          </dl>
        </div>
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

function ReportTotal({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return <div className={`grid grid-cols-[1fr_auto] gap-3 border-t border-skyblue/20 px-3 py-1 first:border-t-0 ${strong ? "bg-skyblue/15 font-bold" : ""}`}><dt>{label}</dt><dd className="tabular-nums">{value}</dd></div>;
}
