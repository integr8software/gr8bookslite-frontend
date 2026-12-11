"use client";
import { getPaymentVoucherSourceModuleLabel } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource";

import { formatCurrency } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import { getCashVoucherPurchaseRequestReference } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherReferenceData";
import type {
  CashVoucherFormValues,
  CashVoucherReportPreviewProps,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import type { ReactNode } from "react";

export function CashVoucherReportPreview({ isOpen, onClose, onGeneratePdf, values }: CashVoucherReportPreviewProps) {
  return (
    <ReportPreviewDrawer
      className="cash-voucher-report-preview-drawer"
      isOpen={isOpen}
      eyebrow="Cash disbursement"
      title="Cash Voucher Preview"
      description="Review the printable cash voucher layout."
      onClose={onClose}
      onGeneratePdf={onGeneratePdf}
    >
      <div className="-m-6 overflow-x-auto p-6">
        <div className="cash-voucher-print-root">
          <CashVoucherReportDocument values={values} />
        </div>
      </div>
      <style jsx global>{`
        @media print {
          @page {
            size: letter portrait;
            margin: 0.35in;
          }

          body * {
            visibility: hidden !important;
          }

          .cash-voucher-print-root,
          .cash-voucher-print-root * {
            visibility: visible !important;
          }

          .cash-voucher-print-root {
            background: #fff !important;
            left: 0 !important;
            margin: 0 !important;
            position: fixed !important;
            top: 0 !important;
            width: 100% !important;
          }

          .cash-voucher-report-page {
            box-shadow: none !important;
            margin: 0 auto !important;
            max-width: 100% !important;
            min-width: 0 !important;
            width: 100% !important;
          }
        }
      `}</style>
    </ReportPreviewDrawer>
  );
}

function CashVoucherReportDocument({ values }: { values: CashVoucherFormValues }) {
  const totalDebit = values.lineEntries.reduce((total, entry) => total + entry.debit, 0);
  const totalCredit = values.lineEntries.reduce((total, entry) => total + entry.credit, 0);
  const voucherAmount = Math.max(parseMoneyAmount(values.amount), totalDebit, totalCredit);
  const documentNo = values.invoiceReferenceNo || values.voucherReferenceNo || "-";
  const purchaseRequestReference = getCashVoucherPurchaseRequestReference(values);

  return (
    <div className="cash-voucher-report-page mx-auto min-w-[49.625rem] max-w-[49.625rem] bg-white px-7 py-5 text-[10px] leading-tight text-slate-900 shadow-sm print:min-w-0 print:max-w-none print:shadow-none">
      <header className="grid grid-cols-[14rem_1fr] items-center pb-4">
        <div className="flex h-16 items-center justify-center text-[10px] font-bold text-sky-800">Company Logo</div>
        <div className="text-[9px]">
          <p className="text-[14px] font-bold">Your Company Name Here</p>
          <p>Abc, 123, Sample, Malamig, Mandaluyong City</p>
          <p>+63 928 576 7289 | companywebsite.com</p>
          <p>VAT REG TIN: 000-000-000-000</p>
        </div>
      </header>

      <div className="grid grid-cols-[1fr_14.125rem] items-center gap-2 pb-3">
        <div>
          <h2 className="text-[26px] font-bold leading-none text-[#12305f]">CASH VOUCHER</h2>
          <p className="mt-2 text-[10px]">Cash disbursement voucher for approved payments.</p>
        </div>
        <div className="border border-[#b9cde0] bg-[#edf3fb]">
          <MetaCell label="CV No." value={values.voucherNo || documentNo} />
          <MetaCell label="Date" value={formatShortDateLabel(values.voucherDate)} />
          <MetaCell label="Status" value={values.status} />
        </div>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-3">
        <DetailsPanel title="PAYEE INFORMATION" rows={[
          ["Payee", values.partyName],
          ["Reference Module", getPaymentVoucherSourceModuleLabel(values.sourceModule)],
          ["Invoice Ref.", values.invoiceReferenceNo],
          ["Cost Center", values.costCenter || values.projectName],
        ]} />
        <DetailsPanel title="PAYMENT INFORMATION" rows={[
          ["Payment Method", values.paymentMethod],
          ["Due Date", formatShortDateLabel(values.paymentDueDate)],
          ["Currency", values.currency],
          ["Exchange Rate", values.exchangeRate],
        ]} />
      </div>

      <table className="w-full table-fixed border-collapse text-[9px]">
        <colgroup>
          <col className="w-[20%]" />
          <col className="w-[18%]" />
          <col className="w-[22%]" />
          <col className="w-[16%]" />
          <col className="w-[12%]" />
          <col className="w-[12%]" />
        </colgroup>
        <thead><tr>
          <ReportTableHeader>Account</ReportTableHeader>
          <ReportTableHeader>Payee</ReportTableHeader>
          <ReportTableHeader>Particulars</ReportTableHeader>
          <ReportTableHeader>Cost Center</ReportTableHeader>
          <ReportTableHeader>Debit</ReportTableHeader>
          <ReportTableHeader>Credit</ReportTableHeader>
        </tr></thead>
        <tbody>
          {values.lineEntries.map((entry) => (
            <tr key={entry.id} className="align-top">
              <ReportTableCell>{formatAccountLabel(entry.accountCode, entry.accountName)}</ReportTableCell>
              <ReportTableCell>{entry.partyName || entry.partyCode || values.partyName || "-"}</ReportTableCell>
              <ReportTableCell>{entry.particulars || entry.remarks || "-"}</ReportTableCell>
              <ReportTableCell>{entry.responsibilityCenter || values.costCenter || "-"}</ReportTableCell>
              <ReportTableCell align="right">{entry.debit ? formatCurrency(entry.debit) : ""}</ReportTableCell>
              <ReportTableCell align="right">{entry.credit ? formatCurrency(entry.credit) : ""}</ReportTableCell>
            </tr>
          ))}
        </tbody>
        <tfoot><tr className="bg-[#eef3fb] font-bold text-[#12305f]">
          <td className="border border-[#b9cde0] px-2 py-1" colSpan={4}>*** Nothing Follows ***</td>
          <td className="border border-[#b9cde0] px-2 py-1 text-right">{formatCurrency(totalDebit)}</td>
          <td className="border border-[#b9cde0] px-2 py-1 text-right">{formatCurrency(totalCredit)}</td>
        </tr></tfoot>
      </table>

      <section className="mt-3 border border-[#b9cde0]">
        <h3 className="px-2 py-1 font-bold">Purpose / Remarks:</h3>
        <div className="min-h-12 bg-[#f6f8fb] px-2 py-2">{values.remarks || " "}</div>
      </section>

      <div className="mt-3 grid grid-cols-[1fr_1fr_1fr_1fr] border border-[#b9cde0]">
        <SignatureBox label="Prepared by:" name={values.preparedBy} />
        <SignatureBox label="Verified by:" name="-" />
        <SignatureBox label="Approved by:" name="-" />
        <div className="border-l border-[#b9cde0] px-2 py-1">
          <p className="bg-[#eef3fb] font-bold">PR Reference No.:</p>
          <p className="mt-4 text-center text-base font-bold text-[#12305f]">{purchaseRequestReference}</p>
        </div>
      </div>

      <footer className="mt-3 flex items-center justify-between border-t border-[#b9cde0] pt-2 text-[9px] text-[#12305f]">
        <span className="font-bold">Your Company Name Here</span>
        <span>+63 928 576 7289</span>
        <span>companywebsite.com</span>
      </footer>
    </div>
  );
}

function DetailsPanel({ title, rows }: { title: string; rows: Array<[string, string]> }) {
  return (
    <div className="border border-[#b9cde0]">
      <h3 className="bg-[#e2effb] px-2 py-1 font-bold text-[#12305f]">{title}</h3>
      {rows.map(([label, value]) => (
        <div className="grid grid-cols-[8.25rem_1fr] border-t border-[#cbd5e1]" key={label}>
          <span className="px-2 py-1 font-bold">{label}</span>
          <span className="border-l border-[#cbd5e1] px-2 py-1">{value || "-"}</span>
        </div>
      ))}
    </div>
  );
}

function MetaCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[3.5rem_1fr] border-t border-[#cbd5e1] first:border-t-0">
      <span className="px-2 py-1 font-bold">{label}</span>
      <span className="border-l border-[#cbd5e1] px-2 py-1">{value || "-"}</span>
    </div>
  );
}

function ReportTableHeader({ children }: { children: ReactNode }) {
  return <th className="border border-[#b9cde0] bg-[#e2effb] px-2 py-1 text-center font-bold text-[#12305f]">{children}</th>;
}

function ReportTableCell({ align = "left", children }: { align?: "left" | "right"; children: ReactNode }) {
  return (
    <td
      className={`h-9 border border-[#b9cde0] px-1 py-1 align-top ${
        align === "right" ? "text-right" : "text-left"
      }`}
    >
      {children}
    </td>
  );
}

function SignatureBox({ label, name }: { label: string; name: string }) {
  return (
    <div className="min-h-20 border-l border-[#b9cde0] px-2 py-1 first:border-l-0">
      <p className="bg-[#eef3fb] font-bold">{label}</p>
      <div className="mt-5 border-t border-slate-400" />
      <p className="mt-2 text-center">{name || "-"}</p>
    </div>
  );
}

function formatAccountLabel(accountCode: string, accountName: string) {
  if (accountCode && accountName) {
    return `${accountCode} - ${accountName}`;
  }

  return accountCode || accountName || "-";
}

function parseMoneyAmount(value: string) {
  const amount = Number.parseFloat(value.replace(/[^0-9.-]/g, ""));

  return Number.isFinite(amount) ? amount : 0;
}

function formatShortDateLabel(value: string) {
  return formatTransactionDisplayDate(value) || "-";
}



