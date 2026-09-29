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
  const signatorySlots = ["Prepared by", "Checked by", "Approved by"];
  const generatedAt = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    month: "long",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());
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
      <article className="mx-auto w-[1120px] bg-white p-8 text-[13px] text-darknavy shadow-sm">
        <header className="grid grid-cols-[1fr_1.35fr_0.75fr] items-center gap-5 border-b border-skyblue/50 pb-3">
          <div>
            <Image src="/img/icons/gr8booksneo-logo-wide.png" width={270} height={90} alt="Gr8Books Neo" className="h-[55px] w-[270px] object-contain object-left" />
            <div className="mt-1 text-[11px]">Smart Accounting for a Brighter Business</div>
          </div>
          <div className="text-center leading-5">
            <div className="font-bold uppercase">{company?.name || "Company name"}</div>
            {company?.address && <div>{company.address}</div>}
            {company?.tin && <div>VAT REG TIN: {company.tin}</div>}
            {company?.contactNumber && <div>Telephone No.: {company.contactNumber}</div>}
            {company?.email && <div>Email: {company.email}</div>}
          </div>
          <div className="border-l-2 border-skyblue pl-4 text-base font-bold leading-5">
            <div>People</div>
            <div>Process</div>
            <div>Technology</div>
            <div className="text-sm font-normal">for a Better Tomorrow</div>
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
        <div className="mt-4">
          <div className="font-bold">Amount in Words:</div>
          <div className="mt-1">{formatAccountsPayableVoucherAmountInWords(reportTotals.grossAmount, page.values.currency)}</div>
        </div>
        <div className="mt-3 grid grid-cols-[1fr_300px] items-stretch gap-2">
          <div className="grid grid-cols-3 border border-skyblue/30">
            {signatorySlots.map((label, index) => {
              const signatory = signatories.find((row) => row.label.toLowerCase().startsWith(label.split(" ")[0].toLowerCase())) ?? signatories[index];
              return (
                <div key={label} className="min-h-[118px] border-r border-skyblue/30 p-3 last:border-r-0">
                  <div className="font-bold">{label}:</div>
                  <div className="relative mt-4 h-9 border-b border-darknavy/60">
                    {signatory?.signaturePreview && (
                      <Image
                        className="absolute inset-x-0 bottom-0 mx-auto h-8 w-32 object-contain"
                        src={signatory.signaturePreview}
                        width={128}
                        height={32}
                        unoptimized
                        alt=""
                      />
                    )}
                  </div>
                  <div className="pt-1 font-semibold">{signatory?.name || ""}</div>
                  <div>{signatory?.position || ""}</div>
                </div>
              );
            })}
          </div>
          <dl className="overflow-hidden rounded border border-skyblue/30">
            <div className="bg-skyblue/15 px-3 py-1.5 font-bold">Summary</div>
            <ReportTotal label="Total Gross Amount" value={formatCurrency(reportTotals.grossAmount, page.values.currency)} />
            <ReportTotal label="Less: VAT Amount" value={formatCurrency(reportTotals.vatAmount, page.values.currency)} />
            <ReportTotal label="Less: EWT Amount" value={formatCurrency(reportTotals.ewtAmount, page.values.currency)} />
            <ReportTotal label="Total Replenishment Amount" value={formatCurrency(reportTotals.replenishmentAmount, page.values.currency)} strong />
          </dl>
        </div>
        <footer className="mt-3 grid grid-cols-[1fr_auto] items-end gap-6 text-[11px]">
          <section>
            <h2 className="font-bold">Notes:</h2>
            <ol className="list-decimal pl-4">
              <li>This report serves as a summary of petty cash vouchers for replenishment.</li>
              <li>All original receipts must be attached to the corresponding PCVs.</li>
              <li>Prepared from Gr8Books Neo. This is a system generated report.</li>
            </ol>
          </section>
          <div className="text-right">
            <div>Generated on: {generatedAt}</div>
            <div className="mt-1">Page 1 of 1</div>
          </div>
        </footer>
      </article>
    </ReportPreviewDrawer>
  );
}

function ReportTotal({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return <div className={`grid grid-cols-[1fr_auto] gap-3 border-t border-skyblue/20 px-3 py-1 first:border-t-0 ${strong ? "bg-skyblue/15 font-bold text-skyblue" : ""}`}><dt>{label}</dt><dd className="tabular-nums">{value}</dd></div>;
}
