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
  CountSheetFundTypeOptions,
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
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionDateInput, TransactionField, TransactionFieldClassName } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";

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
    <div className="grid gap-5 pb-16">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={isEdit ? `Edit Count Sheet | ${form.sheetNo}` : "Add Count Sheet"}
        description="Record physical count, checks on hand, and reconcile fund balance."
        eyebrow={
          <>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement document
          </>
        }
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
            <ModuleActionButton
              disabled={isSubmitting}
              icon={CheckCircle}
              label="Submit Count Sheet"
              onAction={() => handleSave("Submitted")}
              menuItems={[{ icon: Save, label: "Save Draft", onSelect: () => handleSave("Draft") }]}
            />
          </>
        }
      />
      <div className="grid min-w-0 gap-5">

      <div className="grid min-w-0 gap-3 xl:grid-cols-2">
        <TransactionSection number={1} title="General Information" collapsible className="transaction-compact-fields @container min-w-0">
          <div className="grid min-w-0 gap-2.5 @min-[700px]:grid-cols-2 [&>div]:grid-cols-1 @min-[700px]:[&>div]:grid-cols-[9rem_minmax(0,1fr)]">
            <TransactionField compact label="Fund Type" isRequired>
              <AppAdvancedDropdown
                value={form.fundType}
                options={CountSheetFundTypeOptions}
                isClearable={false}
                onChange={(value) => {
                  const fundType = String(value) as CountSheetFormValues["fundType"];
                  setForm((previous) => ({ ...previous, fundType, pettyCashFundId: undefined,
                    pettyCashFundName: fundType === "REVOLVING_FUND" ? "Revolving Fund - Main" : "Petty Cash Fund - Main",
                    fundCode: fundType === "REVOLVING_FUND" ? "RF-001" : "PCF-001", vouchers: [] }));
                }}
              />
            </TransactionField>
            <TransactionField compact label={form.fundType === "REVOLVING_FUND" ? "Revolving Fund" : "Petty Cash Fund"}>
              <input className={TransactionFieldClassName} value={form.pettyCashFundName} onChange={(event) => setForm({ ...form, pettyCashFundName: event.target.value })} />
            </TransactionField>
            <TransactionField compact label="Fund Code">
              <input className={TransactionFieldClassName} value={form.fundCode} onChange={(event) => setForm({ ...form, fundCode: event.target.value })} />
            </TransactionField>
            <TransactionField compact label="Custodian Name">
              <input className={TransactionFieldClassName} value={form.custodianName} placeholder="Enter custodian name" onChange={(event) => setForm({ ...form, custodianName: event.target.value })} />
            </TransactionField>
            <TransactionField compact label="Location">
              <input className={TransactionFieldClassName} value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} />
            </TransactionField>
            <TransactionField compact label="Counted By">
              <input className={TransactionFieldClassName} value={form.countedBy} onChange={(event) => setForm({ ...form, countedBy: event.target.value })} />
            </TransactionField>
          </div>
        </TransactionSection>
        <TransactionSection number={2} title="Count Information" collapsible className="transaction-compact-fields @container min-w-0">
          <div className="grid min-w-0 gap-2.5 @min-[700px]:grid-cols-2 [&>div]:grid-cols-1 @min-[700px]:[&>div]:grid-cols-[8rem_minmax(0,1fr)]">
            <TransactionField compact label="Sheet No.">
              <input className={TransactionFieldClassName} value={form.sheetNo} placeholder="Temporary sheet number" readOnly={!isManualNumbering || (isEdit && form.status === "Submitted")} onChange={(event) => setForm({ ...form, sheetNo: event.target.value })} />
            </TransactionField>
            <TransactionField compact controlId="count-sheet-date" label="Count Date" isRequired>
              <TransactionDateInput id="count-sheet-date" label="Count Date" value={form.countDate} onChange={(value) => setForm({ ...form, countDate: value })} className={TransactionFieldClassName} />
            </TransactionField>
            <TransactionField compact label="Count Time">
              <input className={TransactionFieldClassName} value={form.countTime} placeholder="2:00 PM" onChange={(event) => setForm({ ...form, countTime: event.target.value })} />
            </TransactionField>
            <TransactionField compact label="Status">
              <input className={TransactionFieldClassName} value={form.status} readOnly />
            </TransactionField>
          </div>
        </TransactionSection>
      </div>

      <div className="grid min-w-0 gap-3 xl:grid-cols-2">
        <TransactionSection number={3} title="Cash on Hand" collapsible flush className="min-w-0">
          <CashDenominationGrid denominations={form.denominations} onChange={handleDenominationsChange} />
        </TransactionSection>
        <TransactionSection number={4} title="Checks on Hand" collapsible flush className="min-w-0">
          <ChecksOnHandGrid checks={form.checks} onChange={handleChecksChange} defaultBank={defaultBank} />
        </TransactionSection>
      </div>

      <TransactionSection number={5} title={form.fundType === "REVOLVING_FUND" ? "Outstanding Revolving Funds" : "Outstanding Petty Cash Vouchers"} collapsible flush
        actions={
          <button
            type="button"
            onClick={() => setIsPcvModalOpen(true)}
            className={moduleHeaderActionClassNames.secondary}
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            Select Outstanding {form.fundType === "REVOLVING_FUND" ? "RFs" : "PCVs"}
          </button>
        }>
        <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] text-sm">
          <thead>
            <tr className="bg-darknavy/10 border-b border-darknavy/20 text-darknavy font-semibold">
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
                  <td className="py-1.5 px-3 border-r border-slate-200 font-semibold text-darknavy">{v.pcvNo}</td>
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
            <tr className="bg-offwhite/70 border-t border-darknavy/20 font-bold text-darknavy">
              <td colSpan={3} className="py-2.5 px-3 text-right">
                Total Outstanding {form.fundType === "REVOLVING_FUND" ? "RFs" : "PCVs"}
              </td>
              <td className="py-2.5 px-3 text-right text-darknavy font-extrabold text-sm">
                ₱{totalOutstandingPcvs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
        </div>
      </TransactionSection>

      <CashDisbursementTotalsSection number={6} title="Count Sheet Totals" currency="PHP"
        rows={[
          { label: "Cash on Hand", amount: totalCashOnHand },
          { label: "Checks on Hand", amount: totalChecksOnHand },
          { label: "Outstanding Vouchers", amount: totalOutstandingPcvs, deduction: true },
        ]}
        totalLabel="Actual Cash on Hand" totalAmount={actualPettyCashOnHand} />
      <TransactionSection number={7} title="Reconciliation & Remarks" collapsible flush>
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
      </TransactionSection>

      <TransactionSection number={8} title="Signatories Information" collapsible>
        <div className="grid gap-5 lg:grid-cols-3">
          {([
            { title: "Prepared by", name: form.preparedByName, position: form.preparedByTitle, onNameChange: (value: string) => setForm((current) => ({ ...current, preparedByName: value })), onPositionChange: (value: string) => setForm((current) => ({ ...current, preparedByTitle: value })) },
            { title: "Witnessed by", name: form.witnessedByName, position: form.witnessedByTitle, onNameChange: (value: string) => setForm((current) => ({ ...current, witnessedByName: value })), onPositionChange: (value: string) => setForm((current) => ({ ...current, witnessedByTitle: value })) },
            { title: "Approved by", name: form.approvedByName, position: form.approvedByTitle, onNameChange: (value: string) => setForm((current) => ({ ...current, approvedByName: value })), onPositionChange: (value: string) => setForm((current) => ({ ...current, approvedByTitle: value })) },
          ]).map((signatory) => (
            <div key={signatory.title} className="grid gap-2.5">
              <h3 className="text-sm font-semibold text-darknavy">{signatory.title}</h3>
              <TransactionField label="Name"><input className={TransactionFieldClassName} value={signatory.name} onChange={(event) => signatory.onNameChange(event.target.value)} /></TransactionField>
              <TransactionField label="Position / Title"><input className={TransactionFieldClassName} value={signatory.position} onChange={(event) => signatory.onPositionChange(event.target.value)} /></TransactionField>
            </div>
          ))}
        </div>
      </TransactionSection>

      <TransactionSection number={9} title="Approval & Audit" collapsible flush>
        <ModuleApprovalAuditPanel compact layout="three-column" moduleName="Count Sheet" recordId={form.id} isUnsaved={!form.id} showApprovalDetails={false} />
      </TransactionSection>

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
