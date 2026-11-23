"use client";

import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import {
  PcfRfCountSheetFundTypeLabels,
  PcfRfCountSheetVoucherLabels,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { formatPcfRfCountTime } from "@gr8books/frontend/products/books/data/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetData";
import type { PcfRfCountSheetPrintData } from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDateTime, formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

const sectionTitle = "border-b border-slate-300 bg-sky-100 px-2 py-1 text-[11px] font-bold text-slate-900";
const headRow = "border-b border-slate-200 bg-slate-50 font-semibold text-slate-700";
const cell = "border-r border-slate-200 px-2 py-0.5 font-medium";

function MetaRow({ label, value, labelWidth }: { label: string; value: string; labelWidth: string }) {
  return (
    <div className="flex items-baseline">
      <span className={`${labelWidth} font-bold text-slate-900`}>{label}</span>
      <span className="mr-2">:</span>
      <span className="flex-1">{value || "—"}</span>
    </div>
  );
}

export function PcfRfCountSheetPrintView({ data }: { data: PcfRfCountSheetPrintData }) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const company = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined).data;
  const logoUrl = company?.logoUrl || "/img/icons/gr8booksneo-logo-wide.png";
  const isRevolving = data.fundType === "REVOLVING_FUND";
  const labels = PcfRfCountSheetVoucherLabels[data.fundType];
  const countDate = data.countDate ? formatTransactionDisplayDate(data.countDate) : "";
  const isShort = data.overShortAmount < 0;
  const countTime = formatPcfRfCountTime(data.countTime);
  const signatoryDateTime = (value: string | null | undefined) => (value ? formatDateTime(new Date(value), { timeZone: "Asia/Manila" }) : "");
  const countedRows = data.denominations.filter((row) => row.quantity > 0 || row.kind !== null);

  return (
    <div className="mx-auto max-w-[850px] bg-white p-8 font-sans text-xs text-slate-900 print:max-w-none print:p-0">
      <div className="mb-3 grid grid-cols-[1fr_2fr_1fr] items-start border-b-2 border-slate-900 pb-3">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element -- Print view supports company-hosted logo URLs. */}
          <img src={logoUrl} alt="Company logo" className="h-16 w-36 object-contain object-left" />
        </div>
        <div className="text-center">
          <div className="text-sm font-bold uppercase tracking-wide text-slate-900">{company?.name}</div>
          <div className="text-[10px] text-slate-600">{company?.address}</div>
          <div className="text-[10px] text-slate-600">{company?.tin ? `VAT REG TIN: ${company.tin}` : ""}</div>
          <div className="text-[10px] text-slate-600">{[company?.contactNumber, company?.website].filter(Boolean).join(" | ")}</div>
        </div>
      </div>

      <h1 className="mb-4 text-center text-lg font-black uppercase tracking-wider text-blue-950">{isRevolving ? "REVOLVING FUND" : "PETTY CASH"} COUNT SHEET</h1>

      <div className="mb-4 grid grid-cols-2 gap-x-8 gap-y-1 text-xs font-medium text-slate-800">
        <MetaRow label="Fund Type" value={PcfRfCountSheetFundTypeLabels[data.fundType]} labelWidth="w-32" />
        <MetaRow label="Date" value={countDate} labelWidth="w-24" />
        <MetaRow label="Custodian" value={data.custodianName} labelWidth="w-32" />
        <MetaRow label="Time" value={countTime} labelWidth="w-24" />
        <MetaRow label="Fund Code" value={data.fundCode} labelWidth="w-32" />
        <MetaRow label="Location" value={data.location} labelWidth="w-24" />
        <MetaRow label="Counted By" value={data.countedBy} labelWidth="w-32" />
        <MetaRow label="Sheet No." value={data.sheetNo} labelWidth="w-24" />
      </div>

      <div className="mb-3 border border-slate-300">
        <div className={sectionTitle}>A. CASH ON HAND</div>
        <table className="w-full text-[11px]">
          <thead>
            <tr className={headRow}>
              <th className="border-r border-slate-200 px-2 py-1 text-left">Denomination</th>
              <th className="w-16 border-r border-slate-200 px-2 py-1 text-left">Type</th>
              <th className="w-16 border-r border-slate-200 px-2 py-1 text-center">Qty</th>
              <th className="px-2 py-1 text-right">Amount (₱)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {countedRows.map((row, index) => (
              <tr key={`${row.kind ?? "any"}-${row.denomination}-${index}`}>
                <td className={cell}>{row.label}</td>
                <td className={cell}>{row.kind === "BILL" ? "Bill" : row.kind === "COIN" ? "Coin" : "—"}</td>
                <td className={`${cell} text-center`}>{row.quantity > 0 ? row.quantity : "-"}</td>
                <td className="px-2 py-0.5 text-right font-medium">{row.amount > 0 ? formatAmount(row.amount) : "-"}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-300 bg-sky-50 font-bold">
              <td colSpan={3} className="px-2 py-1 text-left">Total Cash on Hand</td>
              <td className="px-2 py-1 text-right font-extrabold text-blue-900">₱{formatAmount(data.totalCashOnHand)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="mb-3 border border-slate-300">
        <div className={sectionTitle}>B. UNRELEASED CHECKS</div>
        <table className="w-full text-[11px]">
          <thead>
            <tr className={headRow}>
              <th className="w-20 border-r border-slate-200 px-2 py-1 text-left">Date</th>
              <th className="w-24 border-r border-slate-200 px-2 py-1 text-left">DV No.</th>
              <th className="border-r border-slate-200 px-2 py-1 text-left">Bank</th>
              <th className="w-20 border-r border-slate-200 px-2 py-1 text-left">Check No.</th>
              <th className="border-r border-slate-200 px-2 py-1 text-left">Payee</th>
              <th className="w-24 px-2 py-1 text-right">Amt. (₱)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.checks.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-3 text-center italic text-slate-400">None</td>
              </tr>
            ) : (
              data.checks.map((check, index) => (
                <tr key={`${check.dvNo ?? "manual"}-${check.checkNo}-${index}`}>
                  <td className={cell}>{formatTransactionDisplayDate(check.checkDate) || "-"}</td>
                  <td className={cell}>{check.dvNo || "-"}</td>
                  <td className={cell}>{check.bankName || check.bankPayee || "-"}</td>
                  <td className={cell}>{check.checkNo}</td>
                  <td className={cell}>{check.payee || "-"}</td>
                  <td className="px-2 py-0.5 text-right font-medium">{formatAmount(check.amount)}</td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-300 bg-sky-50 font-bold">
              <td colSpan={5} className="px-2 py-1 text-right">Total Unreleased Checks</td>
              <td className="px-2 py-1 text-right font-extrabold text-blue-900">₱{formatAmount(data.totalUnreleasedChecks)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="mb-3 flex items-center justify-between border border-sky-300 bg-sky-100/70 p-2 text-xs">
        <span className="font-bold tracking-wider text-slate-800">TOTAL CASH & UNRELEASED CHECKS (A + B)</span>
        <span className="text-sm font-black text-blue-950">₱{formatAmount(data.totalCashAndChecks)}</span>
      </div>

      <div className="mb-3 border border-slate-300">
        <div className={sectionTitle}>C. {labels.section.toUpperCase()} {isRevolving ? "(NOT YET REPLENISHED)" : "(NOT YET REIMBURSED)"}</div>
        <table className="w-full text-[11px]">
          <thead>
            <tr className={headRow}>
              <th className="w-28 border-r border-slate-200 px-2 py-1 text-left">{labels.number}</th>
              <th className="w-20 border-r border-slate-200 px-2 py-1 text-left">Date</th>
              <th className="border-r border-slate-200 px-2 py-1 text-left">Payee</th>
              <th className="border-r border-slate-200 px-2 py-1 text-left">Particulars</th>
              <th className="w-24 px-2 py-1 text-right">Amount (₱)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.vouchers.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-3 text-center italic text-slate-400">No outstanding vouchers.</td>
              </tr>
            ) : (
              data.vouchers.map((voucher, index) => (
                <tr key={`${voucher.voucherNo}-${index}`}>
                  <td className={cell}>{voucher.voucherNo}</td>
                  <td className={cell}>{formatTransactionDisplayDate(voucher.date) || "-"}</td>
                  <td className={cell}>{voucher.payee || "-"}</td>
                  <td className={cell}>{voucher.particulars || "-"}</td>
                  <td className="px-2 py-0.5 text-right font-medium">{formatAmount(voucher.amount)}</td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-300 bg-sky-50 font-bold">
              <td colSpan={4} className="px-2 py-1 text-right">{labels.total}</td>
              <td className="px-2 py-1 text-right font-extrabold text-blue-900">₱{formatAmount(data.totalOutstandingPcvs)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3">
        <div className="border border-slate-300">
          <div className={sectionTitle}>D. SUMMARY</div>
          <table className="w-full text-[11px]">
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              <tr>
                <td className="px-2 py-1">Total Cash & Unreleased Checks</td>
                <td className="px-2 py-1 text-right font-semibold">{formatAmount(data.totalCashAndChecks)}</td>
              </tr>
              <tr>
                <td className="px-2 py-1">{labels.less}</td>
                <td className="px-2 py-1 text-right font-semibold">{formatAmount(data.totalOutstandingPcvs)}</td>
              </tr>
              <tr className="border-y border-slate-200 bg-slate-50 font-bold">
                <td className="px-2 py-1 text-slate-900">{labels.actual}</td>
                <td className="px-2 py-1 text-right text-blue-900">{formatAmount(data.actualPettyCashOnHand)}</td>
              </tr>
              <tr>
                <td className="px-2 py-1">Authorized Fund Amount</td>
                <td className="px-2 py-1 text-right font-semibold">{formatAmount(data.authorizedFundAmount)}</td>
              </tr>
              <tr className="border-t border-slate-300 bg-sky-50 font-bold">
                <td className="px-2 py-1 text-slate-900">Over (Short)</td>
                <td className="px-2 py-1 text-right font-black text-blue-900">
                  {isShort ? `(${formatAmount(Math.abs(data.overShortAmount))})` : formatAmount(data.overShortAmount)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="flex flex-col border border-slate-300">
          <div className={sectionTitle}>E. REMARKS</div>
          <div className="flex-1 p-3 text-[11px] leading-relaxed text-slate-700">{data.remarks || "—"}</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 border-t border-slate-200 pt-4">
        {[
          // Prepared By is the user who created the sheet and Approved By the approver; Witnessed By is signed on paper.
          { title: "Prepared by:", name: data.preparedBy ?? "", position: "", at: data.preparedAt },
          { title: "Witnessed by:", name: "", position: "", at: null },
          { title: "Approved by:", name: data.approvedBy ?? "", position: "", at: data.approvedAt },
        ].map((signatory) => (
          <div key={signatory.title}>
            <div className="mb-8 text-[11px] font-bold text-slate-800">{signatory.title}</div>
            <div className="mb-1 w-full border-b border-slate-400" />
            <div className="text-[11px] font-bold text-slate-900">{signatory.name}</div>
            <div className="text-[10px] text-slate-600">{signatory.position}</div>
            <div className="mt-0.5 text-[9px] text-slate-500">{signatoryDateTime(signatory.at)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
