"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Check,
  FilePlus2,
  FileText,
  HelpCircle,
  RefreshCw,
  Save,
  Settings,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  RecurringTransactionsHref,
  RecurringTransactionsParentLabel,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";
import { upsertRecurringTemplate } from "@gr8books/frontend/products/books/services/financial-maintenance/recurring-transactions/RecurringTransactionsService";
import type {
  RecurringGenerationMode,
  RecurringTransactionTemplate,
} from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";

export function RecurringTransactionsCreateFromTransactionPage() {
  const router = useRouter();

  // Source Transaction state
  const [sourceData, setSourceData] = useState({
    transactionType: "Accounts Payable Voucher",
    sourceNo: "APV-000006",
    partyName: "National Bookstore",
    date: "09/22/2026",
    amount: "₱5,303.57",
    remarks: "Monthly office supplies",
    moduleStatus: "Approved",
  });

  // Recurring Setup state
  const [templateName, setTemplateName] = useState("Monthly Office Supplies APV");
  const [status, setStatus] = useState("Active");
  const [frequency, setFrequency] = useState("Monthly");
  const [repeatEvery, setRepeatEvery] = useState(1);
  const [dayOfMonth, setDayOfMonth] = useState("1st");
  const [startDate, setStartDate] = useState("10/01/2026");
  const [endDate, setEndDate] = useState("09/30/2027");
  const [nextRunDate, setNextRunDate] = useState("11/01/2026");
  const [generationMode, setGenerationMode] = useState<RecurringGenerationMode>("Generate for Approval");
  const [autoCopyAttachments, setAutoCopyAttachments] = useState(true);
  const [autoCalcTaxes, setAutoCalcTaxes] = useState(true);

  // Tabs on preview card
  const [previewTab, setPreviewTab] = useState<"lines" | "schedule">("lines");

  const handleSave = (asDraft = false) => {
    const template: RecurringTransactionTemplate = {
      id: `rt-${Date.now()}`,
      templateName,
      transactionType: "Accounts Payable Voucher",
      typeCode: "APV",
      party: sourceData.partyName,
      projectCostCenter: "Corporate Office",
      frequency: "Monthly",
      frequencyDetail: `Monthly Day ${dayOfMonth.replace(/\D/g, "") || "1"}`,
      repeatEvery,
      dayOfMonth: 1,
      startDate: "2026-10-01",
      endDate: "2027-09-30",
      noEndDate: false,
      nextRunDate: "Nov 01, 2026",
      generationMode,
      amount: 5303.57,
      currency: "PHP",
      exchangeRate: 1.0,
      responsibilityCenter: "Corporate Office",
      referenceDescription: sourceData.remarks,
      defaultAccount: "Office Supplies Expense",
      remarks: "Converted from APV-000006",
      status: asDraft ? "Draft" : "Active",
      isActive: !asDraft,
      skipWeekendsHolidays: true,
      autoPauseOnFailure: true,
      notifyPreparer: true,
      routeForApproval: true,
      preventDuplicates: true,
      sendAlertOnFailure: true,
      entries: [
        {
          id: "entry-101",
          accountCode: "Office Supplies",
          accountTitle: "Bond Paper",
          quantity: 1,
          unitPrice: 2946.43,
          amount: 2946.43,
          vatType: "12%",
          ewtCode: "WC 120 (2%)",
          responsibilityCenter: "Corporate Office",
        },
        {
          id: "entry-102",
          accountCode: "Office Supplies",
          accountTitle: "T-Shirt",
          quantity: 1,
          unitPrice: 2357.14,
          amount: 2357.14,
          vatType: "12%",
          ewtCode: "WC 120 (2%)",
          responsibilityCenter: "Corporate Office",
        },
      ],
      upcomingSchedules: [
        {
          id: "s-1",
          runNumber: 1,
          runDate: "11/01/2026",
          transactionDate: "11/01/2026",
          amount: 5303.57,
          status: "Scheduled",
        },
        {
          id: "s-2",
          runNumber: 2,
          runDate: "12/01/2026",
          transactionDate: "12/01/2026",
          amount: 5303.57,
          status: "Scheduled",
        },
        {
          id: "s-3",
          runNumber: 3,
          runDate: "01/01/2027",
          transactionDate: "01/01/2027",
          amount: 5303.57,
          status: "Scheduled",
        },
      ],
    };

    upsertRecurringTemplate(template);
    toast.success(asDraft ? "Saved as draft" : "Recurring template created successfully!");
    router.push(RecurringTransactionsHref);
  };

  return (
    <section className="books-compact-page grid gap-5 text-darknavy">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-darknavy">
            Create Recurring Template
          </h1>
          <p className="mt-1 text-sm text-darknavy/60">
            Convert an existing APV, DV, JV, or Billing Invoice into a recurring transaction
            template.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.push(RecurringTransactionsHref)}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-darknavy/15 bg-white px-4 py-2.5 text-sm font-semibold text-darknavy shadow-xs transition hover:bg-darknavy/5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave(true)}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-darknavy/15 bg-white px-4 py-2.5 text-sm font-semibold text-darknavy shadow-xs transition hover:bg-darknavy/5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <FileText className="h-4 w-4 text-darknavy/70" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave(false)}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Save className="h-4 w-4 stroke-[2]" />
            <span>Create Template</span>
          </button>
        </div>
      </div>

      {/* Top 2-Card Grid: Source Transaction & Recurring Setup */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Card 1: Source Transaction */}
        <div className="flex flex-col justify-between rounded-md border border-darknavy/10 bg-white p-6 shadow-sm">
          <div>
            <div className="flex items-center gap-2 border-b border-darknavy/10 pb-3">
              <FileText className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-bold text-darknavy">Source Transaction</h2>
            </div>
            <p className="mt-2 text-xs text-darknavy/60">
              This is the existing transaction that will be used as the basis for the recurring
              template.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3 text-xs">
              <div className="sm:col-span-1 text-darknavy/60 font-medium pt-2">
                Transaction Type
              </div>
              <div className="sm:col-span-2 rounded-md border border-darknavy/10 bg-slate-50/70 px-3 py-2 font-semibold text-darknavy">
                {sourceData.transactionType}
              </div>

              <div className="sm:col-span-1 text-darknavy/60 font-medium pt-2">Source No.</div>
              <div className="sm:col-span-2 rounded-md border border-darknavy/10 bg-slate-50/70 px-3 py-2 font-semibold text-darknavy">
                {sourceData.sourceNo}
              </div>

              <div className="sm:col-span-1 text-darknavy/60 font-medium pt-2">Party Name</div>
              <div className="sm:col-span-2 rounded-md border border-darknavy/10 bg-slate-50/70 px-3 py-2 font-semibold text-darknavy">
                {sourceData.partyName}
              </div>

              <div className="sm:col-span-1 text-darknavy/60 font-medium pt-2">Date</div>
              <div className="sm:col-span-2 flex items-center justify-between rounded-md border border-darknavy/10 bg-slate-50/70 px-3 py-2 font-medium text-darknavy">
                <span>{sourceData.date}</span>
                <Calendar className="h-4 w-4 text-darknavy/40" />
              </div>

              <div className="sm:col-span-1 text-darknavy/60 font-medium pt-2">Amount</div>
              <div className="sm:col-span-2 rounded-md border border-darknavy/10 bg-slate-50/70 px-3 py-2 font-bold text-darknavy">
                {sourceData.amount}
              </div>

              <div className="sm:col-span-1 text-darknavy/60 font-medium pt-2">Remarks</div>
              <div className="sm:col-span-2 rounded-md border border-darknavy/10 bg-slate-50/70 px-3 py-2 font-medium text-darknavy">
                {sourceData.remarks}
              </div>

              <div className="sm:col-span-1 text-darknavy/60 font-medium pt-2">Module Status</div>
              <div className="sm:col-span-2 flex items-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <Check className="h-3 w-3 stroke-[2.5]" />
                  <span>{sourceData.moduleStatus}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-darknavy/10 pt-4 text-center">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50/60 px-4 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100/70"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Change Source Transaction</span>
            </button>
          </div>
        </div>

        {/* Card 2: Recurring Setup */}
        <div className="rounded-md border border-darknavy/10 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-darknavy/10 pb-3">
            <Settings className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-bold text-darknavy">Recurring Setup</h2>
          </div>
          <p className="mt-2 text-xs text-darknavy/60">
            Define the schedule and settings for the recurring transaction template.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
            {/* Template Name */}
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="font-semibold text-darknavy">
                Template Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="h-10 rounded-md border border-darknavy/15 bg-white px-3 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Status */}
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="font-semibold text-darknavy">
                Status <span className="text-red-500">*</span>
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-10 rounded-md border border-darknavy/15 bg-white px-3 text-xs font-semibold text-emerald-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="Active">● Active</option>
                <option value="Paused">● Paused</option>
              </select>
            </div>

            {/* Frequency */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-darknavy">
                Frequency <span className="text-red-500">*</span>
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="h-10 rounded-md border border-darknavy/15 bg-white px-3 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="Monthly">Monthly</option>
                <option value="Weekly">Weekly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Annually">Annually</option>
              </select>
            </div>

            {/* Repeat Every */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-darknavy">
                Repeat Every <span className="text-red-500">*</span>
              </label>
              <div className="flex">
                <input
                  type="number"
                  min={1}
                  value={repeatEvery}
                  onChange={(e) => setRepeatEvery(Number(e.target.value))}
                  className="h-10 w-16 rounded-l-md border border-darknavy/15 bg-white px-3 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <span className="inline-flex items-center rounded-r-md border border-l-0 border-darknavy/15 bg-darknavy/[0.04] px-3 text-xs font-medium text-darknavy/70">
                  Month(s)
                </span>
              </div>
            </div>

            {/* Day of Month */}
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="font-semibold text-darknavy">
                Day of Month <span className="text-red-500">*</span>
              </label>
              <select
                value={dayOfMonth}
                onChange={(e) => setDayOfMonth(e.target.value)}
                className="h-10 rounded-md border border-darknavy/15 bg-white px-3 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="1st">1st</option>
                <option value="5th">5th</option>
                <option value="10th">10th</option>
                <option value="15th">15th</option>
                <option value="Last Day">Last Day</option>
              </select>
            </div>

            {/* Start Date */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-darknavy">
                Start Date <span className="text-red-500">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-10 w-full rounded-md border border-darknavy/15 bg-white px-3 pr-8 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                />
                <Calendar className="pointer-events-none absolute right-3 h-4 w-4 text-darknavy/40" />
              </div>
            </div>

            {/* End Date */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-darknavy">End Date</label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-10 w-full rounded-md border border-darknavy/15 bg-white px-3 pr-8 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                />
                <Calendar className="pointer-events-none absolute right-3 h-4 w-4 text-darknavy/40" />
              </div>
            </div>

            {/* Next Run Date */}
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="font-semibold text-darknavy">Next Run Date</label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  readOnly
                  value={nextRunDate}
                  className="h-10 w-full rounded-md border border-darknavy/15 bg-darknavy/[0.03] px-3 pr-8 text-xs font-medium text-darknavy/70 outline-none"
                />
                <Calendar className="pointer-events-none absolute right-3 h-4 w-4 text-darknavy/40" />
              </div>
            </div>

            {/* Generation Mode */}
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="font-semibold text-darknavy">
                Generation Mode <span className="text-red-500">*</span>
              </label>
              <select
                value={generationMode}
                onChange={(e) => setGenerationMode(e.target.value as RecurringGenerationMode)}
                className="h-10 rounded-md border border-darknavy/15 bg-white px-3 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="Generate for Approval">Generate for Approval</option>
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>
            </div>

            {/* Toggles */}
            <div className="flex items-center gap-3 sm:col-span-2 pt-2">
              {/* Toggle 1: Auto-copy attachments */}
              <div className="flex flex-1 items-center justify-between rounded-md border border-darknavy/10 bg-darknavy/[0.02] p-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-darknavy">Auto-copy attachments</span>
                  <HelpCircle className="h-3.5 w-3.5 text-darknavy/40" />
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoCopyAttachments}
                  onClick={() => setAutoCopyAttachments(!autoCopyAttachments)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    autoCopyAttachments ? "bg-blue-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      autoCopyAttachments ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 2: Auto-calculate taxes */}
              <div className="flex flex-1 items-center justify-between rounded-md border border-darknavy/10 bg-darknavy/[0.02] p-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-darknavy">
                    Auto-calculate taxes using current tax rules
                  </span>
                  <HelpCircle className="h-3.5 w-3.5 text-darknavy/40" />
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoCalcTaxes}
                  onClick={() => setAutoCalcTaxes(!autoCalcTaxes)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    autoCalcTaxes ? "bg-blue-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      autoCalcTaxes ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2-Card Grid: Template Preview (Left) & Generated Transactions Preview (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column (8 cols): Template Preview */}
        <div className="rounded-md border border-darknavy/10 bg-white p-6 shadow-sm lg:col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-darknavy/10 pb-3">
              <FileText className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-bold text-darknavy">Template Preview</h2>
            </div>

            {/* Sub-tabs: Transaction Lines / Schedule Preview */}
            <div className="mt-3 border-b border-darknavy/10">
              <nav className="-mb-px flex space-x-6 text-xs">
                <button
                  type="button"
                  onClick={() => setPreviewTab("lines")}
                  className={`pb-2.5 font-bold transition border-b-2 ${
                    previewTab === "lines"
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-darknavy/60 hover:text-darknavy"
                  }`}
                >
                  Transaction Lines
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab("schedule")}
                  className={`pb-2.5 font-bold transition border-b-2 ${
                    previewTab === "schedule"
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-darknavy/60 hover:text-darknavy"
                  }`}
                >
                  Schedule Preview
                </button>
              </nav>
            </div>

            {/* Lines Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-darknavy/10 bg-darknavy/[0.02] text-[11px] font-semibold text-darknavy/70 uppercase">
                    <th className="px-3 py-2.5">#</th>
                    <th className="px-3 py-2.5">Item / Particulars</th>
                    <th className="px-3 py-2.5">Expense Type</th>
                    <th className="px-3 py-2.5">Gross Amount</th>
                    <th className="px-3 py-2.5">VAT</th>
                    <th className="px-3 py-2.5">EWT</th>
                    <th className="px-3 py-2.5">Responsibility Center</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-darknavy/5 font-medium text-darknavy">
                  <tr>
                    <td className="px-3 py-2.5 text-darknavy/50">1</td>
                    <td className="px-3 py-2.5 font-semibold">Bond Paper</td>
                    <td className="px-3 py-2.5 text-darknavy/70">Office Supplies</td>
                    <td className="px-3 py-2.5 font-semibold">₱2,946.43</td>
                    <td className="px-3 py-2.5 text-darknavy/70">12%</td>
                    <td className="px-3 py-2.5 text-darknavy/70">WC 120 (2%)</td>
                    <td className="px-3 py-2.5 text-darknavy/70">Corporate Office</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 text-darknavy/50">2</td>
                    <td className="px-3 py-2.5 font-semibold">T-Shirt</td>
                    <td className="px-3 py-2.5 text-darknavy/70">Office Supplies</td>
                    <td className="px-3 py-2.5 font-semibold">₱2,357.14</td>
                    <td className="px-3 py-2.5 text-darknavy/70">12%</td>
                    <td className="px-3 py-2.5 text-darknavy/70">WC 120 (2%)</td>
                    <td className="px-3 py-2.5 text-darknavy/70">Corporate Office</td>
                  </tr>
                  {/* Total Row */}
                  <tr className="border-t border-darknavy/10 bg-slate-50/50 font-bold">
                    <td colSpan={3} className="px-3 py-2.5 text-right text-darknavy/70">
                      Total:
                    </td>
                    <td className="px-3 py-2.5 font-bold text-darknavy">₱5,303.57</td>
                    <td className="px-3 py-2.5 font-bold text-darknavy">₱568.24</td>
                    <td className="px-3 py-2.5 font-bold text-darknavy">₱94.70</td>
                    <td className="px-3 py-2.5"></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom Alert Banner */}
          <div className="mt-6 flex items-center gap-3 rounded-md border border-blue-200 bg-blue-50/60 p-3 text-xs text-blue-900">
            <ShieldAlert className="h-4 w-4 shrink-0 text-blue-600" />
            <p>
              When created, Neo will keep the original APV unchanged and generate new APV drafts
              based on this schedule.
            </p>
          </div>
        </div>

        {/* Right Column (4 cols): Generated Transactions Preview */}
        <div className="rounded-md border border-darknavy/10 bg-white p-6 shadow-sm lg:col-span-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-darknavy/10 pb-3">
              <Calendar className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-bold text-darknavy">Generated Transactions Preview</h2>
            </div>
            <p className="mt-2 text-xs text-darknavy/60">
              Upcoming documents that will be generated based on this template.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-darknavy/10 text-[11px] font-semibold text-darknavy/60">
                    <th className="pb-2.5 pr-2">#</th>
                    <th className="pb-2.5 pr-3">Run Date</th>
                    <th className="pb-2.5 pr-3">Status</th>
                    <th className="pb-2.5">Transaction Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-darknavy/5 font-medium text-darknavy">
                  <tr>
                    <td className="py-2.5 pr-2 text-darknavy/50">1</td>
                    <td className="py-2.5 pr-3 font-semibold text-darknavy">11/01/2026</td>
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                        Draft
                      </span>
                    </td>
                    <td className="py-2.5 font-semibold text-darknavy">APV</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-2 text-darknavy/50">2</td>
                    <td className="py-2.5 pr-3 font-semibold text-darknavy">12/01/2026</td>
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                        Draft
                      </span>
                    </td>
                    <td className="py-2.5 font-semibold text-darknavy">APV</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-2 text-darknavy/50">3</td>
                    <td className="py-2.5 pr-3 font-semibold text-darknavy">01/01/2027</td>
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                        Draft
                      </span>
                    </td>
                    <td className="py-2.5 font-semibold text-darknavy">APV</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 border-t border-darknavy/10 pt-3 text-right">
            <button
              type="button"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View full schedule ›
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
