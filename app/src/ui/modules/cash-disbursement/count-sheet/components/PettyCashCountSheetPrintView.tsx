"use client";

import React from "react";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { useWorkspaceCompanyRecord } from "@/app/src/hooks/workspace/companies/useWorkspaceCompanyRecord";
import type { PettyCashCountSheetFormValues, PettyCashCountSheetRecord } from "@/app/src/types/modules/cash-disbursement/count-sheet/PettyCashCountSheetTypes";

type PettyCashCountSheetPrintViewProps = {
  data: PettyCashCountSheetFormValues | PettyCashCountSheetRecord;
  companyName?: string;
  companyAddress?: string;
  companyTin?: string;
  companyContact?: string;
  logoUrl?: string;
};

export function PettyCashCountSheetPrintView({
  data,
  companyName = "",
  companyAddress = "",
  companyTin = "",
  companyContact = "",
}: PettyCashCountSheetPrintViewProps) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const company = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined).data;
  const isOver = data.overShortAmount > 0;
  const isShort = data.overShortAmount < 0;
  const isRevolving = data.fundType === "REVOLVING_FUND";
  const countDate = data.countDate
    ? new Date(`${data.countDate.slice(0, 10)}T00:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : "";
  const signatoryDateTime = (field: "preparedAt" | "witnessedAt" | "approvedAt") => {
    const value = field in data ? (data as PettyCashCountSheetRecord)[field] : null;
    return value
      ? new Date(value).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" })
      : `${countDate} ${data.countTime}`;
  };

  return (
    <div className="bg-white text-slate-900 p-8 max-w-[850px] mx-auto text-xs font-sans print:p-0 print:max-w-none">
      {/* Header */}
      <div className="flex items-start justify-between border-b-2 border-slate-900 pb-3 mb-3">
        {/* Brand Logo */}
        <div className="w-1/4">
          <div className="text-xl font-black text-blue-900 tracking-tight flex items-baseline gap-1">
            <span>Gr8Books</span>
            <span className="text-sky-500 font-extrabold">Neo</span>
          </div>
          <div className="text-[9px] text-slate-600 font-medium tracking-tight">Smart Accounting for a Brighter Business</div>
        </div>

        {/* Company Details */}
        <div className="w-2/4 text-center">
          <div className="font-bold text-sm text-slate-900 uppercase tracking-wide">{companyName || company?.name}</div>
          <div className="text-[10px] text-slate-600">{companyAddress || company?.address}</div>
          <div className="text-[10px] text-slate-600">{companyTin || company?.tin ? `VAT REG TIN: ${companyTin || company?.tin}` : ""}</div>
          <div className="text-[10px] text-slate-600">{companyContact || [company?.contactNumber, company?.website].filter(Boolean).join(" | ")}</div>
        </div>

        {/* Tagline */}
        <div className="w-1/4 text-right border-l-2 border-slate-300 pl-3">
          <div className="font-bold text-slate-800 text-[11px] leading-tight">People</div>
          <div className="font-bold text-slate-800 text-[11px] leading-tight">Process</div>
          <div className="font-bold text-blue-900 text-[11px] leading-tight">Technology</div>
          <div className="text-[9px] text-slate-500 mt-0.5 leading-tight">for a Better Tomorrow</div>
        </div>
      </div>

      {/* Report Title */}
      <h1 className="text-center text-lg font-black text-blue-950 uppercase tracking-wider mb-4">
        {isRevolving ? "REVOLVING FUND" : "PETTY CASH"} COUNT SHEET
      </h1>

      {/* Metadata 2-Column Grid */}
      <div className="grid grid-cols-2 gap-x-8 gap-y-1 mb-4 text-xs font-medium text-slate-800">
        <div className="flex items-baseline">
          <span className="w-32 font-bold text-slate-900">{isRevolving ? "Revolving Fund" : "Petty Cash Fund"}</span>
          <span className="mr-2">:</span>
          <span className="flex-1">{data.pettyCashFundName || "—"}</span>
        </div>
        <div className="flex items-baseline">
          <span className="w-24 font-bold text-slate-900">Date</span>
          <span className="mr-2">:</span>
          <span className="flex-1">{countDate}</span>
        </div>

        <div className="flex items-baseline">
          <span className="w-32 font-bold text-slate-900">Custodian</span>
          <span className="mr-2">:</span>
          <span className="flex-1">{data.custodianName || "-"}</span>
        </div>
        <div className="flex items-baseline">
          <span className="w-24 font-bold text-slate-900">Time</span>
          <span className="mr-2">:</span>
          <span className="flex-1">{data.countTime}</span>
        </div>

        <div className="flex items-baseline">
          <span className="w-32 font-bold text-slate-900">Fund Code</span>
          <span className="mr-2">:</span>
          <span className="flex-1">{data.fundCode || "—"}</span>
        </div>
        <div className="flex items-baseline">
          <span className="w-24 font-bold text-slate-900">Location</span>
          <span className="mr-2">:</span>
          <span className="flex-1">{data.location || "—"}</span>
        </div>

        <div className="flex items-baseline">
          <span className="w-32 font-bold text-slate-900">Counted By</span>
          <span className="mr-2">:</span>
          <span className="flex-1">{data.countedBy || "—"}</span>
        </div>
        <div className="flex items-baseline">
          <span className="w-24 font-bold text-slate-900">Remarks</span>
          <span className="mr-2">:</span>
          <span className="flex-1">{data.remarks || "—"}</span>
        </div>
      </div>

      {/* Side-by-side Tables: A. CASH ON HAND & B. CHECKS ON HAND */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        {/* Section A */}
        <div className="border border-slate-300">
          <div className="bg-sky-100 font-bold px-2 py-1 text-[11px] border-b border-slate-300 text-slate-900">
            A. CASH ON HAND
          </div>
          <table className="w-full text-[11px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
                <th className="py-1 px-2 text-left border-r border-slate-200">Denomination</th>
                <th className="py-1 px-2 text-center border-r border-slate-200 w-16">Qty</th>
                <th className="py-1 px-2 text-right">Amount (₱)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.denominations.map((d, i) => (
                <tr key={i}>
                  <td className="py-0.5 px-2 border-r border-slate-200 font-medium">
                    {d.label || Number(d.denomination).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-0.5 px-2 border-r border-slate-200 text-center font-medium">
                    {d.quantity > 0 ? d.quantity : "-"}
                  </td>
                  <td className="py-0.5 px-2 text-right font-medium">
                    {d.amount > 0 ? Number(d.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-sky-50 border-t border-slate-300 font-bold">
                <td colSpan={2} className="py-1 px-2 text-left text-slate-900">
                  Total Cash On Hand
                </td>
                <td className="py-1 px-2 text-right text-blue-900 font-extrabold">
                  ₱{data.totalCashOnHand.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Section B */}
        <div className="border border-slate-300 flex flex-col justify-between">
          <div>
            <div className="bg-sky-100 font-bold px-2 py-1 text-[11px] border-b border-slate-300 text-slate-900">
              B. CHECKS ON HAND
            </div>
            <table className="w-full text-[11px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
                  <th className="py-1 px-2 text-left border-r border-slate-200">Bank / Payee</th>
                  <th className="py-1 px-2 text-left border-r border-slate-200 w-24">Check No.</th>
                  <th className="py-1 px-2 text-right w-24">Amount (₱)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.checks.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-4 text-center text-slate-400 italic">
                      None
                    </td>
                  </tr>
                ) : (
                  data.checks.map((c, i) => (
                    <tr key={i}>
                      <td className="py-0.5 px-2 border-r border-slate-200 font-medium">{c.bankPayee}</td>
                      <td className="py-0.5 px-2 border-r border-slate-200 font-medium">{c.checkNo}</td>
                      <td className="py-0.5 px-2 text-right font-medium">
                        {Number(c.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="bg-sky-50 border-t border-slate-300 font-bold flex items-center justify-between px-2 py-1 text-[11px]">
            <span className="text-slate-900">Total Checks On Hand</span>
            <span className="text-blue-900 font-extrabold">
              ₱{data.totalChecksOnHand.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* Full-width Highlight Ribbon: TOTAL CASH & CHECKS ON HAND (A + B) */}
      <div className="border border-sky-300 bg-sky-100/70 p-2 flex items-center justify-between mb-3 text-xs">
        <span className="font-bold text-slate-800 tracking-wider">TOTAL CASH & CHECKS ON HAND (A + B)</span>
        <span className="font-black text-blue-950 text-sm">
          ₱{data.totalCashAndChecks.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>

      {/* Section C: OUTSTANDING PETTY CASH VOUCHERS */}
      <div className="border border-slate-300 mb-3">
        <div className="bg-sky-100 font-bold px-2 py-1 text-[11px] border-b border-slate-300 text-slate-900">
          C. OUTSTANDING {isRevolving ? "REVOLVING FUNDS (NOT YET REPLENISHED)" : "PETTY CASH VOUCHERS (NOT YET REIMBURSED)"}
        </div>
        <table className="w-full text-[11px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
              <th className="py-1 px-2 text-left border-r border-slate-200 w-32">{isRevolving ? "RF No." : "PCV No."}</th>
              <th className="py-1 px-2 text-center border-r border-slate-200 w-28">Date</th>
              <th className="py-1 px-2 text-left border-r border-slate-200">Payee / Particulars</th>
              <th className="py-1 px-2 text-right w-32">Amount (₱)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.vouchers.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-3 text-center text-slate-400 italic">
                  No outstanding vouchers.
                </td>
              </tr>
            ) : (
              data.vouchers.map((v, i) => (
                <tr key={i}>
                  <td className="py-0.5 px-2 border-r border-slate-200 font-medium">{v.pcvNo}</td>
                  <td className="py-0.5 px-2 border-r border-slate-200 text-center font-medium">{v.pcvDate || "-"}</td>
                  <td className="py-0.5 px-2 border-r border-slate-200 font-medium">{v.payeeParticulars}</td>
                  <td className="py-0.5 px-2 text-right font-medium">
                    {Number(v.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="bg-sky-50 border-t border-slate-300 font-bold">
              <td colSpan={3} className="py-1 px-2 text-right text-slate-900">
                Total Outstanding {isRevolving ? "RFs" : "PCVs"}
              </td>
              <td className="py-1 px-2 text-right text-blue-900 font-extrabold">
                ₱{data.totalOutstandingPcvs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Side-by-side: D. SUMMARY & E. REMARKS */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {/* Section D */}
        <div className="border border-slate-300">
          <div className="bg-sky-100 font-bold px-2 py-1 text-[11px] border-b border-slate-300 text-slate-900">
            D. SUMMARY
          </div>
          <table className="w-full text-[11px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
                <th className="py-1 px-2 text-left">Particulars</th>
                <th className="py-1 px-2 text-right w-32">Amount (₱)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              <tr>
                <td className="py-1 px-2">Total Cash & Checks on Hand</td>
                <td className="py-1 px-2 text-right font-semibold">
                  {data.totalCashAndChecks.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
              <tr>
                <td className="py-1 px-2">Less: Outstanding {isRevolving ? "RFs" : "PCVs"}</td>
                <td className="py-1 px-2 text-right font-semibold">
                  {data.totalOutstandingPcvs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
              <tr className="bg-slate-50 font-bold border-t border-b border-slate-200">
                <td className="py-1 px-2 text-slate-900">Actual {isRevolving ? "Revolving Fund" : "Petty Cash"} on Hand</td>
                <td className="py-1 px-2 text-right text-blue-900">
                  {data.actualPettyCashOnHand.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
              <tr>
                <td className="py-1 px-2">Authorized Fund Amount</td>
                <td className="py-1 px-2 text-right font-semibold">
                  {data.authorizedFundAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
              <tr className="bg-sky-50 font-bold border-t border-slate-300">
                <td className="py-1 px-2 text-slate-900">Over (Short)</td>
                <td className="py-1 px-2 text-right font-black text-blue-900">
                  {isShort
                    ? `(${Math.abs(data.overShortAmount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`
                    : data.overShortAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section E */}
        <div className="border border-slate-300 flex flex-col">
          <div className="bg-sky-100 font-bold px-2 py-1 text-[11px] border-b border-slate-300 text-slate-900">
            E. REMARKS
          </div>
          <div className="p-3 text-[11px] text-slate-700 flex-1 leading-relaxed">
            {data.remarks || "—"}
          </div>
        </div>
      </div>

      {/* Signatories (3 Columns) */}
      <div className="grid grid-cols-3 gap-6 pt-4 border-t border-slate-200">
        <div>
          <div className="font-bold text-[11px] text-slate-800 mb-8">Prepared by:</div>
          <div className="border-b border-slate-400 mb-1 w-full"></div>
          <div className="font-bold text-[11px] text-slate-900">{data.preparedByName || ""}</div>
          <div className="text-[10px] text-slate-600">{data.preparedByTitle || ""}</div>
          <div className="text-[9px] text-slate-500 mt-0.5">{signatoryDateTime("preparedAt")}</div>
        </div>

        <div>
          <div className="font-bold text-[11px] text-slate-800 mb-8">Witnessed by:</div>
          <div className="border-b border-slate-400 mb-1 w-full"></div>
          <div className="font-bold text-[11px] text-slate-900">{data.witnessedByName || ""}</div>
          <div className="text-[10px] text-slate-600">{data.witnessedByTitle || ""}</div>
          <div className="text-[9px] text-slate-500 mt-0.5">{signatoryDateTime("witnessedAt")}</div>
        </div>

        <div>
          <div className="font-bold text-[11px] text-slate-800 mb-8">Approved by:</div>
          <div className="border-b border-slate-400 mb-1 w-full"></div>
          <div className="font-bold text-[11px] text-slate-900">{data.approvedByName || ""}</div>
          <div className="text-[10px] text-slate-600">{data.approvedByTitle || ""}</div>
          <div className="text-[9px] text-slate-500 mt-0.5">{signatoryDateTime("approvedAt")}</div>
        </div>
      </div>
    </div>
  );
}
