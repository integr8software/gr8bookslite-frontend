"use client";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

import { CashDisbursementTotalsSection } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/CashDisbursementTotalsSection";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle, FileText, Printer, Save, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import type {
  PettyCashCountCheckItem,
  PettyCashCountDenominationItem,
  CountSheetFormValues,
  PettyCashCountVoucherItem,
} from "@gr8books/frontend/products/books/types/cash-disbursement/count-sheet/CountSheetTypes";
import {
  DefaultCountSheetFormValues,
  CountSheetListLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/count-sheet/CountSheetConstants";
import {
  createCountSheet,
  fetchDefaultBank,
  fetchSuggestedSheetNumber,
  updateCountSheet,
} from "@gr8books/frontend/products/books/services/cash-disbursement/count-sheet/CountSheetApi";
import { CashDenominationGrid } from "../components/CashDenominationGrid";
import { ChecksOnHandGrid } from "../components/ChecksOnHandGrid";
import { UnreimbursedPcvModal } from "../components/UnreimbursedPcvModal";
import { CountSheetSummaryCard } from "../components/CountSheetSummaryCard";
import { CountSheetPrintView } from "../components/CountSheetPrintView";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStickyActionHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStickyActionHeader";
import { ModuleApprovalHistory } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionDateInput } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";

type CountSheetFormProps = {
  initialValues?: CountSheetFormValues;
  isEdit?: boolean;
};

export function CountSheetForm({
  initialValues,
  isEdit = false,
}: CountSheetFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<CountSheetFormValues>(
    initialValues || { ...DefaultCountSheetFormValues },
  );
  const [defaultBank, setDefaultBank] = useState<string | null>(null);
  const [isPcvModalOpen, setIsPcvModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [isManualNumbering, setIsManualNumbering] = useState(false);

  // Initialize Default Bank and Suggest Sheet No
  useEffect(() => {
    fetchDefaultBank()
      .then((res) => {
        if (res?.defaultBank) {
          setDefaultBank(res.defaultBank);
        }
      })
      .catch((err) => console.error("Error fetching default bank", err));

    fetchSuggestedSheetNumber()
      .then((res) => {
        setIsManualNumbering(res.inputMode === "MANUAL");
        if (!isEdit && res.sheetNo) {
          setForm((prev) => ({ ...prev, sheetNo: res.sheetNo }));
        }
      })
      .catch((err) => console.error("Error suggesting sheet number", err));
  }, [isEdit]);

  // Real-time auto-reconciliation calculation
  const totalCashOnHand = form.denominations.reduce((sum, d) => sum + (d.amount || 0), 0);
  const totalChecksOnHand = form.checks.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  const totalCashAndChecks = Number((totalCashOnHand + totalChecksOnHand).toFixed(2));
  const totalOutstandingPcvs = form.vouchers.reduce((sum, v) => sum + (Number(v.amount) || 0), 0);
  const actualPettyCashOnHand = Number((totalCashAndChecks - totalOutstandingPcvs).toFixed(2));
  const overShortAmount = Number((actualPettyCashOnHand - (form.authorizedFundAmount || 0)).toFixed(2));

  // Sync calculated totals to form state
  const handleDenominationsChange = (updated: PettyCashCountDenominationItem[]) => {
    const cashTotal = updated.reduce((sum, d) => sum + (d.amount || 0), 0);
    const combined = Number((cashTotal + totalChecksOnHand).toFixed(2));
    const actual = Number((combined - totalOutstandingPcvs).toFixed(2));
    const overShort = Number((actual - (form.authorizedFundAmount || 0)).toFixed(2));

    setForm((prev) => ({
      ...prev,
      denominations: updated,
      totalCashOnHand: cashTotal,
      totalCashAndChecks: combined,
      actualPettyCashOnHand: actual,
      overShortAmount: overShort,
    }));
  };

  const handleChecksChange = (updated: PettyCashCountCheckItem[]) => {
    const checksTotal = updated.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
    const combined = Number((totalCashOnHand + checksTotal).toFixed(2));
    const actual = Number((combined - totalOutstandingPcvs).toFixed(2));
    const overShort = Number((actual - (form.authorizedFundAmount || 0)).toFixed(2));

    setForm((prev) => ({
      ...prev,
      checks: updated,
      totalChecksOnHand: checksTotal,
      totalCashAndChecks: combined,
      actualPettyCashOnHand: actual,
      overShortAmount: overShort,
    }));
  };

  const handleApplyVouchers = (selected: PettyCashCountVoucherItem[]) => {
    const pcvsTotal = selected.reduce((sum, v) => sum + (Number(v.amount) || 0), 0);
    const actual = Number((totalCashAndChecks - pcvsTotal).toFixed(2));
    const overShort = Number((actual - (form.authorizedFundAmount || 0)).toFixed(2));

    setForm((prev) => ({
      ...prev,
      vouchers: selected,
      totalOutstandingPcvs: pcvsTotal,
      actualPettyCashOnHand: actual,
      overShortAmount: overShort,
    }));
  };

  const handleRemoveVoucher = (index: number) => {
    const updated = form.vouchers.filter((_, i) => i !== index);
    const pcvsTotal = updated.reduce((sum, v) => sum + (Number(v.amount) || 0), 0);
    const actual = Number((totalCashAndChecks - pcvsTotal).toFixed(2));
    const overShort = Number((actual - (form.authorizedFundAmount || 0)).toFixed(2));

    setForm((prev) => ({
      ...prev,
      vouchers: updated,
      totalOutstandingPcvs: pcvsTotal,
      actualPettyCashOnHand: actual,
      overShortAmount: overShort,
    }));
  };

  const handleSave = async (status: string) => {
    if (!form.countDate) {
      toast.error("Please enter a valid count date.");
      return;
    }

    try {
      setIsSubmitting(true);
      const payload: CountSheetFormValues = {
        ...form,
        totalCashOnHand,
        totalChecksOnHand,
        totalCashAndChecks,
        totalOutstandingPcvs,
        actualPettyCashOnHand,
        overShortAmount,
        status,
      };

      if (isEdit && form.id) {
        await updateCountSheet(form.id, payload);
        toast.success("Count sheet updated successfully.");
      } else {
        await createCountSheet(payload);
        toast.success("Count sheet saved successfully.");
      }
      router.push(CountSheetListLink);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save count sheet.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <ModuleStickyActionHeader>
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={isEdit ? `Edit Count Sheet | ${form.sheetNo}` : "Add Count Sheet"}
        description="Record physical count, checks on hand, and reconcile fund balance."
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            <button
              type="button"
              onClick={() => router.push(CountSheetListLink)}
              className={moduleHeaderActionClassNames.secondary}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
            <button
              type="button"
              onClick={() => setShowPrintModal(true)}
              className={moduleHeaderActionClassNames.secondary}
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Preview
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSave("Draft")}
              className={`${moduleHeaderActionClassNames.secondary} disabled:cursor-not-allowed disabled:opacity-45`}
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Save Draft
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSave("Submitted")}
              className={`${moduleHeaderActionClassNames.primary} disabled:cursor-not-allowed disabled:opacity-45`}
            >
              <CheckCircle className="h-4 w-4" aria-hidden="true" />
              Submit Count Sheet
            </button>
          </>
        }
      />
      </ModuleStickyActionHeader>

      <div className="mx-auto max-w-7xl space-y-6">

      {/* Header Fields Section */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-2xs space-y-4">
        <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-2">
          Count Sheet Header Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Sheet Number</label>
            <input
              type="text"
              value={form.sheetNo}
              placeholder="Temporary sheet number"
              readOnly={!isManualNumbering || (isEdit && form.status === "Submitted")}
              onChange={(e) => setForm({ ...form, sheetNo: e.target.value })}
              className="w-full py-1.5 px-3 border border-slate-200 rounded focus:ring-1 focus:ring-blue-500 font-medium text-slate-800"
            />
          </div>

          <div>
            <label htmlFor="count-sheet-fund-type" className="block font-semibold text-slate-700 mb-1">Fund Type *</label>
            <select
              id="count-sheet-fund-type"
              value={form.fundType}
              onChange={(event) => {
                const fundType = event.target.value as CountSheetFormValues["fundType"];
                setForm((previous) => ({
                  ...previous,
                  fundType,
                  pettyCashFundId: undefined,
                  pettyCashFundName: fundType === "REVOLVING_FUND" ? "Revolving Fund - Main" : "Petty Cash Fund - Main",
                  fundCode: fundType === "REVOLVING_FUND" ? "RF-001" : "PCF-001",
                  vouchers: [],
                }));
              }}
              className="w-full py-1.5 px-3 border border-slate-200 rounded font-medium text-slate-800"
            >
              <option value="PETTY_CASH">Petty Cash</option>
              <option value="REVOLVING_FUND">Revolving Fund</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">{form.fundType === "REVOLVING_FUND" ? "Revolving Fund" : "Petty Cash Fund"}</label>
            <input
              type="text"
              value={form.pettyCashFundName}
              placeholder={form.fundType === "REVOLVING_FUND" ? "Revolving Fund - Main" : "Petty Cash Fund - Main"}
              onChange={(e) => setForm({ ...form, pettyCashFundName: e.target.value })}
              className="w-full py-1.5 px-3 border border-slate-200 rounded focus:ring-1 focus:ring-blue-500 font-medium text-slate-800"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Fund Code</label>
            <input
              type="text"
              value={form.fundCode}
              placeholder="PCF-001"
              onChange={(e) => setForm({ ...form, fundCode: e.target.value })}
              className="w-full py-1.5 px-3 border border-slate-200 rounded focus:ring-1 focus:ring-blue-500 font-medium text-slate-800"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Custodian Name</label>
            <input
              type="text"
              value={form.custodianName}
              placeholder="e.g. Dandel Crusem"
              onChange={(e) => setForm({ ...form, custodianName: e.target.value })}
              className="w-full py-1.5 px-3 border border-slate-200 rounded focus:ring-1 focus:ring-blue-500 font-medium text-slate-800"
            />
          </div>

          <div>
            <label htmlFor="count-sheet-date" className="block font-semibold text-slate-700 mb-1">Date</label>
            <TransactionDateInput
              id="count-sheet-date"
              label="Date"
              value={form.countDate}
              onChange={(value) => setForm({ ...form, countDate: value })}
              className="w-full py-1.5 px-3 border border-slate-200 rounded focus:ring-1 focus:ring-blue-500 font-medium text-slate-800"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Time</label>
            <input
              type="text"
              value={form.countTime}
              placeholder="2:00 PM"
              onChange={(e) => setForm({ ...form, countTime: e.target.value })}
              className="w-full py-1.5 px-3 border border-slate-200 rounded focus:ring-1 focus:ring-blue-500 font-medium text-slate-800"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Location</label>
            <input
              type="text"
              value={form.location}
              placeholder="Head Office"
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full py-1.5 px-3 border border-slate-200 rounded focus:ring-1 focus:ring-blue-500 font-medium text-slate-800"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Counted By</label>
            <input
              type="text"
              value={form.countedBy}
              placeholder="Accounting Department"
              onChange={(e) => setForm({ ...form, countedBy: e.target.value })}
              className="w-full py-1.5 px-3 border border-slate-200 rounded focus:ring-1 focus:ring-blue-500 font-medium text-slate-800"
            />
          </div>
        </div>
      </div>

      {/* Side-by-side Tables: Section A & Section B */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <CashDenominationGrid
          denominations={form.denominations}
          onChange={handleDenominationsChange}
        />
        <ChecksOnHandGrid
          checks={form.checks}
          onChange={handleChecksChange}
          defaultBank={defaultBank}
        />
      </div>

      {/* Section C: Outstanding PCVs (Not Yet Reimbursed) */}
      <div className="bg-white rounded border border-slate-300 overflow-hidden shadow-sm">
        <div className="bg-sky-100 text-slate-800 font-bold px-3 py-2 text-xs tracking-wider border-b border-slate-300 flex items-center justify-between">
          <span>C. OUTSTANDING {form.fundType === "REVOLVING_FUND" ? "REVOLVING FUNDS (NOT YET REPLENISHED)" : "PETTY CASH VOUCHERS (NOT YET REIMBURSED)"}</span>
          <button
            type="button"
            onClick={() => setIsPcvModalOpen(true)}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 bg-white hover:bg-blue-50 px-2.5 py-1 rounded border border-blue-200 shadow-2xs transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Select Outstanding {form.fundType === "REVOLVING_FUND" ? "RFs" : "PCVs"}
          </button>
        </div>

        <table className="w-full text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
              <th className="py-2 px-3 text-left w-36 border-r border-slate-200">{form.fundType === "REVOLVING_FUND" ? "RF No." : "PCV No."}</th>
              <th className="py-2 px-3 text-center w-28 border-r border-slate-200">Date</th>
              <th className="py-2 px-3 text-left border-r border-slate-200">Payee / Particulars</th>
              <th className="py-2 px-3 text-right w-36">Amount (₱)</th>
              <th className="py-2 px-2 text-center w-12"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {form.vouchers.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-400 italic font-medium">
                  No outstanding vouchers selected. Use the selection button to add vouchers.
                </td>
              </tr>
            ) : (
              form.vouchers.map((v, i) => (
                <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-1.5 px-3 border-r border-slate-200 font-semibold text-blue-900">{v.pcvNo}</td>
                  <td className="py-1.5 px-3 border-r border-slate-200 text-center text-slate-600">{formatTransactionDisplayDate(v.pcvDate) || "-"}</td>
                  <td className="py-1.5 px-3 border-r border-slate-200 text-slate-800">{v.payeeParticulars}</td>
                  <td className="py-1.5 px-3 text-right font-semibold text-slate-900">
                    {Number(v.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-1.5 px-2 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveVoucher(i)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="bg-sky-50/70 border-t-2 border-slate-300 font-bold text-slate-900">
              <td colSpan={3} className="py-2.5 px-3 text-right">
                Total Outstanding {form.fundType === "REVOLVING_FUND" ? "RFs" : "PCVs"}
              </td>
              <td className="py-2.5 px-3 text-right text-blue-900 font-extrabold text-sm">
                ₱{totalOutstandingPcvs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Sections D & E: Summary Reconciliation & Remarks */}
      <CashDisbursementTotalsSection title="Count Sheet Totals" currency="PHP"
        rows={[
          { label: "Cash on Hand", amount: totalCashOnHand },
          { label: "Checks on Hand", amount: totalChecksOnHand },
          { label: "Outstanding Vouchers", amount: totalOutstandingPcvs, deduction: true },
        ]}
        totalLabel="Actual Cash on Hand" totalAmount={actualPettyCashOnHand} />
      <CountSheetSummaryCard
        fundType={form.fundType}
        totalCashOnHand={totalCashOnHand}
        totalChecksOnHand={totalChecksOnHand}
        totalCashAndChecks={totalCashAndChecks}
        totalOutstandingPcvs={totalOutstandingPcvs}
        actualPettyCashOnHand={actualPettyCashOnHand}
        authorizedFundAmount={form.authorizedFundAmount}
        overShortAmount={overShortAmount}
        remarks={form.remarks || ""}
        onRemarksChange={(remarks) => setForm({ ...form, remarks })}
        onAuthorizedAmountChange={(val) => {
          const overShort = Number((actualPettyCashOnHand - val).toFixed(2));
          setForm({ ...form, authorizedFundAmount: val, overShortAmount: overShort });
        }}
      />

      {/* Signatories Information */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-2xs space-y-4">
        <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-2">
          Signatories Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="space-y-2">
            <h3 className="font-bold text-slate-800">Prepared by:</h3>
            <input
              type="text"
              placeholder="Name"
              value={form.preparedByName}
              onChange={(e) => setForm({ ...form, preparedByName: e.target.value })}
              className="w-full py-1 px-2.5 border border-slate-200 rounded font-medium"
            />
            <input
              type="text"
              placeholder="Position / Title"
              value={form.preparedByTitle}
              onChange={(e) => setForm({ ...form, preparedByTitle: e.target.value })}
              className="w-full py-1 px-2.5 border border-slate-200 rounded text-slate-600"
            />
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-slate-800">Witnessed by:</h3>
            <input
              type="text"
              placeholder="Name"
              value={form.witnessedByName}
              onChange={(e) => setForm({ ...form, witnessedByName: e.target.value })}
              className="w-full py-1 px-2.5 border border-slate-200 rounded font-medium"
            />
            <input
              type="text"
              placeholder="Position / Title"
              value={form.witnessedByTitle}
              onChange={(e) => setForm({ ...form, witnessedByTitle: e.target.value })}
              className="w-full py-1 px-2.5 border border-slate-200 rounded text-slate-600"
            />
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-slate-800">Approved by:</h3>
            <input
              type="text"
              placeholder="Name"
              value={form.approvedByName}
              onChange={(e) => setForm({ ...form, approvedByName: e.target.value })}
              className="w-full py-1 px-2.5 border border-slate-200 rounded font-medium"
            />
            <input
              type="text"
              placeholder="Position / Title"
              value={form.approvedByTitle}
              onChange={(e) => setForm({ ...form, approvedByTitle: e.target.value })}
              className="w-full py-1 px-2.5 border border-slate-200 rounded text-slate-600"
            />
          </div>
        </div>
      </div>

      <section className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
        <ModuleApprovalHistory isUnsaved={!form.id} verticalLayout />
      </section>

      {/* Unreimbursed PCV Modal */}
      <UnreimbursedPcvModal
        fundType={form.fundType}
        isOpen={isPcvModalOpen}
        onClose={() => setIsPcvModalOpen(false)}
        onSelect={handleApplyVouchers}
        alreadySelectedPcvNos={form.vouchers.map((v) => v.pcvNo)}
      />

      {/* Print / Preview Modal */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-auto print:p-0 print:bg-white print:static print:inset-auto">
          <div className="bg-white rounded-lg shadow-2xl border border-slate-300 w-full max-w-4xl overflow-hidden flex flex-col max-h-[95vh] print:border-none print:shadow-none print:max-h-none print:max-w-none print:w-full">
            <div className="flex items-center justify-between px-6 py-3 border-b border-slate-200 bg-slate-100 print:hidden">
              <span className="font-bold text-sm text-slate-800">Print Preview: {form.fundType === "REVOLVING_FUND" ? "Revolving Fund" : "Petty Cash"} Count Sheet</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded shadow-xs cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Document
                </button>
                <button
                  type="button"
                  onClick={() => setShowPrintModal(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-800 rounded border border-slate-300 bg-white cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="overflow-auto p-4 flex-1 print:p-0 print:overflow-visible">
              <CountSheetPrintView
                data={{
                  ...form,
                  totalCashOnHand,
                  totalChecksOnHand,
                  totalCashAndChecks,
                  totalOutstandingPcvs,
                  actualPettyCashOnHand,
                  overShortAmount,
                }}
              />
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
