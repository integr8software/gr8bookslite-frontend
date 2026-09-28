import toast from "react-hot-toast";
import { formatAccountsPayableVoucherAmountInWords } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { createPettyCashVoucherCustomizedReportData } from "@/app/src/data/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherCustomizedReportData";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { useCurrentCustomizedReportLayout } from "@/app/src/hooks/modules/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import { createCustomizedReportPreviewHtml, getCustomizedReportPreviewHeight, openCustomizedReportPdf } from "@/app/src/services/modules/system-administration/customized-reports/CustomizeReportRuntime";
import type { PettyCashVoucherActionPageState } from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import type { FormSignatoryRow } from "@/app/src/types/modules/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@/app/src/types/workspace/WorkspaceCompanyTypes";
import { ReportPreviewDrawer } from "@/app/src/ui/shared/reports/Reports";
import { formatCurrency } from "@/app/src/utils/currency.util";
import { formatBusinessDate, formatDate } from "@/app/src/utils/date.util";

const money = (value: string | number, currency: string) => formatCurrency(Number(String(value).replace(/,/g, "")) || 0, currency);

export function PettyCashVoucherReportPreview({
  isOpen, onClose, onGeneratePdf, page, signatories, company, vatOptions,
}: {
  isOpen: boolean;
  onClose: () => void;
  onGeneratePdf: () => void;
  page: PettyCashVoucherActionPageState;
  signatories: FormSignatoryRow[];
  company?: WorkspaceCompanyRecord;
  vatOptions: AppAdvancedDropdownOption[];
}) {
  const { values, totals } = page;
  const currency = values.currency || "PHP";
  const formattedAmountInWords = formatAccountsPayableVoucherAmountInWords(totals.grossAmount, currency);
  const amountInWords = formattedAmountInWords === "-" ? "Zero" : formattedAmountInWords;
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
  const currentLayout = useCurrentCustomizedReportLayout("PCV", isOpen, branchUnitId, companyId);
  if (currentLayout.status !== "unconfigured") {
    const data = createPettyCashVoucherCustomizedReportData(values, company, signatories, vatOptions);
    return (
      <ReportPreviewDrawer isOpen={isOpen} eyebrow="Cash disbursement" title="Petty Cash Voucher Preview"
        description="Review the saved Customized Reports layout." onClose={onClose}
        onGeneratePdf={currentLayout.status === "saved" ? () => {
          void openCustomizedReportPdf(currentLayout.layout, data, `PCV-${values.transactionNo || "draft"}`)
            .catch(() => toast.error("Unable to generate the customized voucher PDF."));
        } : undefined}>
        {currentLayout.status === "saved"
          ? <iframe title={`Customized voucher preview for ${values.transactionNo || "draft"}`}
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
    <ReportPreviewDrawer isOpen={isOpen} eyebrow="Cash disbursement" title="Petty Cash Voucher Preview"
      description="No saved layout exists for this branch. Showing the standard report." onClose={onClose} onGeneratePdf={onGeneratePdf}>
      <article className="mx-auto w-[720px] bg-white p-7 text-[10px] text-darknavy shadow-sm" style={{ "--skyblue": "#57c4e5" } as React.CSSProperties}>
        <header className="grid grid-cols-[150px_1fr_150px] items-center gap-5 border-b border-darknavy/40 pb-3">
          <div>{company?.logoUrl
            ? <img src={company.logoUrl} width={145} height={55} alt={`${company.name} logo`} className="max-h-14 w-auto object-contain" />
            : <span className="text-xl font-bold text-skyblue">{company?.name || "Company"}</span>}</div>
          <div className="text-center leading-4">
            <div className="text-sm font-bold uppercase">{company?.name || "Company name"}</div>
            {company?.address && <div>{company.address}</div>}
            {company?.tin && <div>VAT REG TIN: {company.tin}</div>}
            {company?.contactNumber && <div>Tel: {company.contactNumber}</div>}
          </div>
          <div aria-hidden="true" />
        </header>
        <div className="mt-5 flex items-start justify-between gap-6">
          <h1 className="border-b-2 border-skyblue pb-2 text-2xl font-extrabold uppercase tracking-wide">Petty Cash Voucher</h1>
          <dl className="grid min-w-72 grid-cols-[90px_1fr] gap-x-3 gap-y-1 rounded border border-skyblue/30 bg-skyblue/10 p-3">
            <dt className="font-semibold">PCV No.</dt><dd className="font-bold">{values.transactionNo}</dd>
            <dt className="font-semibold">PCV Date</dt><dd>{formatDate(values.documentDate)}</dd>
            <dt className="font-semibold">Status</dt><dd>{values.status}</dd>
          </dl>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <section className="overflow-hidden rounded border border-skyblue/30">
            <h2 className="bg-skyblue/15 px-3 py-2 font-bold uppercase">Payee / claimant information</h2>
            <InfoRow label="Name" value={values.partyName} labelWidth="145px" />
            <InfoRow label="Responsibility Center" value={values.responsibilityCenter} labelWidth="145px" />
            <InfoRow label="Project" value={values.projectName} labelWidth="145px" />
            <InfoRow label="Remarks" value={values.remarks} labelWidth="145px" />
          </section>
          <section className="overflow-hidden rounded border border-skyblue/30 self-start">
            <h2 className="bg-skyblue/15 px-3 py-2 font-bold uppercase">Petty cash fund information</h2>
            <InfoRow label="Petty Cash Fund" value={values.accountTitle || values.accountCode} />
            <InfoRow label="Currency" value={currency} />
            <InfoRow label="Exchange Rate" value={values.exchangeRate} />
          </section>
        </div>
        <table className="mt-5 w-full table-fixed border-collapse text-[8px]">
          <colgroup>
            {[3, 7, 17, 13, 8, 7, 6, 9, 7, 6, 9, 8].map((width, index) => <col key={index} style={{ width: `${width}%` }} />)}
          </colgroup>
          <thead className="bg-skyblue/15"><tr>
            {["#", "Date", "Supplier / Payee Name", "Particulars", "Gross Amount", "VAT Type", "VAT Rate", "VAT Amount", "EWT Code", "EWT Rate", "EWT Amount", "Net of VAT"].map((label) =>
              <th key={label} className="border border-skyblue/30 px-1 py-2 text-center font-bold">{label}</th>)}
          </tr></thead>
          <tbody className="text-[7px]">
            {values.items.map((item, index) => <tr key={item.id}>
              <Cell>{index + 1}</Cell><Cell>{formatBusinessDate(item.date)}</Cell><Cell>{item.supplierName}</Cell>
              <Cell>{item.particulars.trim() || values.remarks.trim() || ""}</Cell>
              <Cell numeric>{money(item.grossAmount, currency)}</Cell><Cell>{vatOptions.find((option) => option.value === item.vatType)?.name || item.vatType}</Cell><Cell numeric>{item.vatPercent}</Cell>
              <Cell numeric>{money(item.vatAmount, currency)}</Cell><Cell>{item.ewtCode}</Cell><Cell numeric>{item.ewtPercent}</Cell>
              <Cell numeric>{money(item.ewtAmount, currency)}</Cell><Cell numeric>{money(item.netAmount, currency)}</Cell>
            </tr>)}
            <tr className="bg-skyblue/10 font-bold"><td className="border border-skyblue/30 px-1 py-2 text-right" colSpan={4}>TOTAL</td>
              <Cell numeric>{formatCurrency(totals.grossAmount, currency)}</Cell><Cell /><Cell />
              <Cell numeric>{formatCurrency(totals.vatAmount, currency)}</Cell><Cell /><Cell />
              <Cell numeric>{formatCurrency(totals.ewtAmount, currency)}</Cell><Cell numeric>{formatCurrency(totals.netAmount, currency)}</Cell>
            </tr>
          </tbody>
        </table>
        <div className="mt-5 grid grid-cols-[1fr_270px] items-start gap-8">
          <div><div className="font-bold">Amount in Words:</div><div className="mt-1">{amountInWords}</div></div>
          <dl className="overflow-hidden rounded border border-skyblue/30">
            <SummaryRow label="Gross Amount" value={formatCurrency(totals.grossAmount, currency)} />
            <SummaryRow label="Less: VAT Amount" value={formatCurrency(totals.vatAmount, currency)} />
            <SummaryRow label="Less: EWT Amount" value={formatCurrency(totals.ewtAmount, currency)} />
            <SummaryRow label="Net Amount" value={formatCurrency(totals.disburseAmount, currency)} strong />
          </dl>
        </div>
        <div className="mt-5 grid grid-cols-3 border border-skyblue/30">
          {signatorySlots.map((label, index) => {
            const signatory = signatories.find((row) => row.label.toLowerCase().startsWith(label.split(" ")[0].toLowerCase())) ?? signatories[index];
            return <div key={label} className="min-h-24 border-r border-skyblue/30 p-3 last:border-r-0">
              <div className="font-bold">{label}:</div>
              <div className="mt-7 border-t border-darknavy/60 pt-1 font-semibold">{signatory?.name || ""}</div>
              <div>{signatory?.position || ""}</div>
            </div>;
          })}
        </div>
        <footer className="mt-3 grid grid-cols-[1fr_240px] items-end gap-6 text-[9px]">
          <section className="rounded border border-skyblue/30 bg-skyblue/5 p-3">
            <h2 className="font-bold">Notes:</h2>
            <ol className="mt-1 list-decimal pl-4">
              <li>Original receipts must be attached to this voucher.</li>
              <li>Claims are subject to company policies and approval.</li>
              <li>This is a system-generated document. No signature is required if electronically approved.</li>
            </ol>
          </section>
          <div className="text-right">
            <div>Generated from Gr8Books Neo</div>
            <div>{generatedAt}</div>
          </div>
        </footer>
      </article>
    </ReportPreviewDrawer>
  );
}

function InfoRow({ label, value, labelWidth = "125px" }: { label: string; value?: string; labelWidth?: string }) {
  return <div className="grid border-t border-skyblue/20" style={{ gridTemplateColumns: `${labelWidth} minmax(0, 1fr)` }}><span className="border-r border-skyblue/20 px-3 py-1 font-semibold">{label}</span><span className="px-3 py-1">{value?.trim() || ""}</span></div>;
}

function Cell({ children, numeric = false }: { children?: React.ReactNode; numeric?: boolean }) {
  return <td className={`break-words border border-skyblue/30 px-1 py-2 ${numeric ? "text-right tabular-nums" : ""}`}>{children}</td>;
}

function SummaryRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return <div className={`grid grid-cols-[1fr_auto] border-t border-skyblue/20 px-2 py-1 first:border-t-0 ${strong ? "bg-skyblue/15 text-sm font-bold" : ""}`}><dt>{label}</dt><dd className="tabular-nums">{value}</dd></div>;
}
