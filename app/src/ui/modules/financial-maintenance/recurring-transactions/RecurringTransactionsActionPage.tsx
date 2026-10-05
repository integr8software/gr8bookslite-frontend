"use client";

import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  FileCheck,
  FileSpreadsheet,
  FileText,
  HelpCircle,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  CurrencyOptions,
  DefaultParticularAccountOptions,
  EwtCodeOptions,
  FrequencyOptions,
  GenerationModeOptions,
  PartyLookupOptions,
  ProjectLookupOptions,
  RecurringTransactionsHref,
  RecurringTransactionsParentLabel,
  ResponsibilityCenterOptions,
  TransactionTypeOptions,
  VatTypeOptions,
} from "@/app/src/constants/modules/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";
import { useRecurringTransactionsFormPage } from "@/app/src/hooks/modules/financial-maintenance/recurring-transactions/useRecurringTransactionsFormPage";
import type {
  RecurringFrequency,
  RecurringGenerationMode,
  RecurringTransactionFormTab,
  RecurringTransactionType,
} from "@/app/src/types/modules/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";
import { formatCurrency } from "@/app/src/utils/currency.util";

function formatDateDisplay(dateStr: string) {
  if (!dateStr) return "";
  try {
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const monthIndex = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, monthIndex, day);
      return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
  } catch {
    return dateStr;
  }
}

const FORM_TABS: { id: RecurringTransactionFormTab; label: string }[] = [
  { id: "details", label: "Template Details" },
  { id: "rules", label: "Schedule Rules" },
  { id: "entries", label: "Default Entries" },
  { id: "approval", label: "Approval & Notifications" },
  { id: "attachments", label: "Attachments" },
];

export function RecurringTransactionsActionPage() {
  const {
    isEdit,
    activeTab,
    setActiveTab,
    templateName,
    setTemplateName,
    generationMode,
    setGenerationMode,
    transactionType,
    setTransactionType,
    responsibilityCenter,
    setResponsibilityCenter,
    party,
    setParty,
    currency,
    setCurrency,
    exchangeRate,
    setExchangeRate,
    projectCostCenter,
    setProjectCostCenter,
    referenceDescription,
    setReferenceDescription,
    amount,
    setAmount,
    isActive,
    setIsActive,
    remarks,
    setRemarks,
    frequency,
    setFrequency,
    repeatEvery,
    setRepeatEvery,
    dayOfMonth,
    setDayOfMonth,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    noEndDate,
    setNoEndDate,
    nextRunDate,
    skipWeekendsHolidays,
    setSkipWeekendsHolidays,
    autoPauseOnFailure,
    setAutoPauseOnFailure,
    notifyPreparer,
    setNotifyPreparer,
    routeForApproval,
    setRouteForApproval,
    preventDuplicates,
    setPreventDuplicates,
    sendAlertOnFailure,
    setSendAlertOnFailure,
    entries,
    handleAddLine,
    handleDuplicateLine,
    handleRemoveLine,
    handleUpdateLine,
    upcomingSchedules,
    errors,
    isSubmitting,
    handleBack,
    handleSave,
  } = useRecurringTransactionsFormPage();

  const title = isEdit ? "Edit Recurring Template" : "New Recurring Template";

  return (
    <section className="grid gap-5 text-darknavy">
      {/* Top Header with Action Buttons */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-darknavy">{title}</h1>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              Draft
            </span>
          </div>
          <p className="mt-1 text-sm text-darknavy/60">
            Create a reusable template for recurring accounting, billing, and payables transactions.
          </p>
        </div>

        {/* Action Buttons Top Right */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-darknavy/15 bg-white px-4 py-2.5 text-sm font-semibold text-darknavy shadow-xs transition hover:bg-darknavy/5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSave(true)}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-darknavy/15 bg-white px-4 py-2.5 text-sm font-semibold text-darknavy shadow-xs transition hover:bg-darknavy/5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <FileText className="h-4 w-4 text-darknavy/70" />
            <span>Save as Draft</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const el = document.getElementById("schedule-preview-card");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-darknavy/15 bg-white px-4 py-2.5 text-sm font-semibold text-darknavy shadow-xs transition hover:bg-darknavy/5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Calendar className="h-4 w-4 text-darknavy/70" />
            <span>Preview Schedule</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSave(false)}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Save className="h-4 w-4 stroke-[2]" />
            <span>Save Template</span>
          </button>
        </div>
      </div>

      {/* Horizontal Tabs */}
      <div className="w-full min-w-0 max-w-full rounded-md border border-slate-200 bg-white shadow-xs overflow-hidden">
        <nav
          className="flex w-full min-w-0 items-center overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Form Tabs"
        >
          {FORM_TABS.map((tab) => {
            const isActiveTab = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex shrink-0 items-center justify-center px-4 pt-3 pb-2.5 sm:px-5 sm:pt-3 sm:pb-2.5 text-xs sm:text-sm whitespace-nowrap transition-colors ${
                  isActiveTab
                    ? "font-semibold text-blue-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-blue-600"
                    : "font-medium text-slate-600 hover:text-darknavy"
                }`}
              >
                <span
                  className="inline-flex flex-col items-center justify-center before:block before:h-0 before:font-semibold before:invisible before:overflow-hidden before:content-[attr(data-text)]"
                  data-text={tab.label}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Two-Column Content Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column (8 of 12 columns) */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          {/* Card 1: Template Details */}
          <div className="rounded-md border border-darknavy/10 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-darknavy/10 pb-3">
              <FileText className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-bold text-darknavy">Template Details</h2>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Template Name */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-darknavy">
                  Template Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="e.g. Monthly Office Rent"
                  className={`h-10 rounded-md border bg-white px-3 text-xs font-medium text-darknavy outline-none focus:ring-1 ${
                    errors.templateName
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-darknavy/15 focus:border-blue-500 focus:ring-blue-500"
                  }`}
                />
                {errors.templateName && (
                  <span className="text-[11px] font-medium text-red-500">
                    {errors.templateName}
                  </span>
                )}
              </div>

              {/* Generation Mode */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-darknavy">
                  Generation Mode <span className="text-red-500">*</span>
                </label>
                <select
                  value={generationMode}
                  onChange={(e) => setGenerationMode(e.target.value as RecurringGenerationMode)}
                  className="h-10 rounded-md border border-darknavy/15 bg-white px-3 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                >
                  {GenerationModeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Transaction Type */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-darknavy">
                  Transaction Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={transactionType}
                  onChange={(e) => setTransactionType(e.target.value as RecurringTransactionType)}
                  className="h-10 rounded-md border border-darknavy/15 bg-white px-3 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                >
                  {TransactionTypeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Responsibility Center */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-darknavy">
                  Responsibility Center <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <select
                    value={responsibilityCenter}
                    onChange={(e) => setResponsibilityCenter(e.target.value)}
                    className="h-10 w-full rounded-md border border-darknavy/15 bg-white px-3 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  >
                    {ResponsibilityCenterOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Party / Customer / Supplier */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-darknavy">
                  Party / Customer / Supplier <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <select
                    value={party}
                    onChange={(e) => setParty(e.target.value)}
                    className="h-10 w-full rounded-md border border-darknavy/15 bg-white px-3 pr-8 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  >
                    {PartyLookupOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {party && (
                    <button
                      type="button"
                      onClick={() => setParty("")}
                      className="absolute right-7 p-1 text-darknavy/40 hover:text-darknavy"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Currency & Exchange Rate */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-darknavy">
                    Currency <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="h-10 rounded-md border border-darknavy/15 bg-white px-2.5 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  >
                    {CurrencyOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-darknavy">
                    Exchange Rate <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={exchangeRate.toFixed(4)}
                    onChange={(e) => setExchangeRate(Number(e.target.value))}
                    className="h-10 rounded-md border border-darknavy/15 bg-slate-50/60 px-3 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Project / Cost Center */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-darknavy">Project / Cost Center</label>
                <div className="relative flex items-center">
                  <select
                    value={projectCostCenter}
                    onChange={(e) => setProjectCostCenter(e.target.value)}
                    className="h-10 w-full rounded-md border border-darknavy/15 bg-white px-3 pr-8 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="">None / Not Applicable</option>
                    {ProjectLookupOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {projectCostCenter && (
                    <button
                      type="button"
                      onClick={() => setProjectCostCenter("")}
                      className="absolute right-7 p-1 text-darknavy/40 hover:text-darknavy"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Amount */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-darknavy">
                  Amount <span className="text-red-500">*</span>
                </label>
                <div className="flex">
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="h-10 rounded-l-md border border-r-0 border-darknavy/15 bg-darknavy/[0.04] px-2.5 text-xs font-semibold text-darknavy/80 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  >
                    {CurrencyOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.value}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="h-10 w-full rounded-r-md border border-darknavy/15 bg-white px-3 text-xs font-semibold text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Reference / Description */}
              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-xs font-semibold text-darknavy">
                  Reference / Description <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={referenceDescription}
                  onChange={(e) => setReferenceDescription(e.target.value)}
                  placeholder="e.g. Monthly office rental expense - Main Office"
                  className="h-10 rounded-md border border-darknavy/15 bg-white px-3 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Remarks (First) */}
              <div className="flex flex-col gap-1 sm:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-darknavy">Remarks</label>
                  <span className="text-[11px] text-darknavy/40">{remarks.length}/500</span>
                </div>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Optional notes or context about this recurring schedule..."
                  className="rounded-md border border-darknavy/15 bg-white p-3 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Active Template Switch Toggle (Below Remarks) */}
              <div className="flex items-center justify-between rounded-md border border-darknavy/10 bg-darknavy/[0.02] px-3 py-1.5 sm:col-span-2">
                <div className="flex flex-wrap items-center gap-x-2">
                  <span className="text-xs font-bold text-darknavy">Active Template</span>
                  <span className="hidden text-darknavy/30 sm:inline">•</span>
                  <p className="text-[11px] text-darknavy/60">
                    Template will be available for generating transactions.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isActive}
                  onClick={() => setIsActive(!isActive)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isActive ? "bg-blue-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      isActive ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Schedule Rules */}
          <div className="rounded-md border border-darknavy/10 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-bold text-darknavy">Schedule Rules</h2>
            </div>

            {/* Row 1: Frequency, Repeat Every, Day of Month, Start Date, End Date, No End Date */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-[repeat(5,minmax(0,1fr))_auto] items-start">
              {/* Frequency */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-darknavy">
                  Frequency <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as RecurringFrequency)}
                    className="h-10 w-full appearance-none rounded-md border border-darknavy/15 bg-white px-3 pr-8 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  >
                    {FrequencyOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-darknavy/50" />
                </div>
              </div>

              {/* Repeat Every */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-darknavy">
                  Repeat Every <span className="text-red-500">*</span>
                </label>
                <div className="flex h-10 w-full rounded-md border border-darknavy/15 bg-white focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                  <input
                    type="number"
                    min={1}
                    value={repeatEvery}
                    onChange={(e) => setRepeatEvery(Number(e.target.value))}
                    className="h-full w-full min-w-0 rounded-l-md bg-transparent px-3 text-xs font-medium text-darknavy outline-none"
                  />
                  <span className="inline-flex shrink-0 items-center rounded-r-md border-l border-darknavy/15 bg-darknavy/[0.03] px-3 text-xs font-medium text-darknavy/70">
                    {frequency === "Daily"
                      ? "day(s)"
                      : frequency === "Weekly" || frequency === "Bi-weekly"
                      ? "week(s)"
                      : frequency === "Annually"
                      ? "year(s)"
                      : frequency === "Quarterly"
                      ? "quarter(s)"
                      : "month(s)"}
                  </span>
                </div>
              </div>

              {/* Day of Month */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-darknavy">
                  Day of Month <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={dayOfMonth}
                    onChange={(e) => setDayOfMonth(Number(e.target.value))}
                    className="h-10 w-full appearance-none rounded-md border border-darknavy/15 bg-white px-3 pr-8 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  >
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-darknavy/50" />
                </div>
              </div>

              {/* Start Date */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-darknavy">
                  Start Date <span className="text-red-500">*</span>
                </label>
                <div className="relative flex h-10 w-full items-center justify-between rounded-md border border-darknavy/15 bg-white px-3 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                  <span className="text-xs font-medium text-darknavy select-none">
                    {formatDateDisplay(startDate) || "Select date"}
                  </span>
                  <Calendar className="h-4 w-4 text-darknavy/50 shrink-0" />
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </div>
              </div>

              {/* End Date */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-darknavy">End Date</label>
                <div
                  className={`relative flex h-10 w-full items-center justify-between rounded-md border px-3 transition-colors ${
                    noEndDate
                      ? "border-darknavy/10 bg-darknavy/[0.04] text-darknavy/40"
                      : "border-darknavy/15 bg-white text-darknavy focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500"
                  }`}
                >
                  <span className="text-xs font-medium select-none">
                    {noEndDate ? "" : formatDateDisplay(endDate) || "Select date"}
                  </span>
                  <Calendar className={`h-4 w-4 shrink-0 ${noEndDate ? "text-darknavy/25" : "text-darknavy/50"}`} />
                  <input
                    type="date"
                    disabled={noEndDate}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* No End Date */}
              <div className="flex flex-col items-center gap-1 xl:px-2">
                <label className="text-xs font-semibold text-darknavy text-center whitespace-nowrap">
                  No End Date
                </label>
                <div className="flex h-10 items-center justify-center">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={noEndDate}
                    onClick={() => setNoEndDate(!noEndDate)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      noEndDate ? "bg-blue-600" : "bg-slate-300"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        noEndDate ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Row 2: Next Run Date, Skip Weekends / Holidays, Auto Pause After Failed Runs */}
            <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-end">
              {/* Next Run Date */}
              <div className="flex flex-col gap-1 xl:col-span-3">
                <label className="text-xs font-semibold text-darknavy">Next Run Date</label>
                <input
                  type="text"
                  readOnly
                  value={nextRunDate}
                  className="h-10 w-full rounded-md border border-darknavy/15 bg-darknavy/[0.03] px-3 text-xs font-medium text-darknavy/80 outline-none select-none cursor-default"
                />
              </div>

              {/* Skip Weekends / Holidays */}
              <div className="flex items-center gap-3 xl:col-span-4 xl:h-10 xl:self-end">
                <button
                  type="button"
                  role="switch"
                  aria-checked={skipWeekendsHolidays}
                  onClick={() => setSkipWeekendsHolidays(!skipWeekendsHolidays)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    skipWeekendsHolidays ? "bg-blue-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      skipWeekendsHolidays ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-darknavy">Skip Weekends / Holidays</span>
                    <HelpCircle className="h-3.5 w-3.5 text-darknavy/40 shrink-0" />
                  </div>
                  <p className="text-[11px] leading-tight text-darknavy/60">
                    Move to next business day if the run date falls on a weekend or holiday.
                  </p>
                </div>
              </div>

              {/* Auto Pause After Failed Runs */}
              <div className="flex items-center gap-3 xl:col-span-5 xl:h-10 xl:self-end">
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoPauseOnFailure}
                  onClick={() => setAutoPauseOnFailure(!autoPauseOnFailure)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    autoPauseOnFailure ? "bg-blue-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      autoPauseOnFailure ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-darknavy">Auto Pause After Failed Runs</span>
                    <HelpCircle className="h-3.5 w-3.5 text-darknavy/40 shrink-0" />
                  </div>
                  <p className="text-[11px] leading-tight text-darknavy/60">
                    Automatically pause this template if a run fails.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Default Entries Table */}
          <div className="rounded-md border border-darknavy/10 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-darknavy/10 pb-4">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-blue-600" />
                <h2 className="text-sm font-bold text-darknavy">Default Entries</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-md border border-darknavy/15 bg-white px-3 py-1.5 text-xs font-semibold text-darknavy hover:bg-darknavy/5"
                >
                  <FileText className="h-3.5 w-3.5 text-darknavy/60" />
                  <span>Import from Template</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddLine}
                  className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Line</span>
                </button>
              </div>
            </div>

            {/* Entries Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-xs">
                <thead>
                  <tr className="border-b border-darknavy/10 text-[11px] font-semibold text-darknavy/60">
                    <th className="pb-3 pr-2 w-8">#</th>
                    <th className="pb-3 pr-3 min-w-[200px]">Particulars / Item / Account</th>
                    <th className="pb-3 pr-3 min-w-[140px]">Account Title / Expense Type</th>
                    <th className="pb-3 pr-3 w-16">Qty</th>
                    <th className="pb-3 pr-3 w-28">Unit Price</th>
                    <th className="pb-3 pr-3 w-28">Amount</th>
                    <th className="pb-3 pr-3 w-32">VAT Type</th>
                    <th className="pb-3 pr-3 w-32">EWT Code</th>
                    <th className="pb-3 pr-3 min-w-[170px]">Responsibility Center</th>
                    <th className="pb-3 w-16 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-darknavy/5 font-medium text-darknavy">
                  {entries.map((line, index) => (
                    <tr key={line.id} className="hover:bg-darknavy/[0.01]">
                      {/* # */}
                      <td className="py-2.5 pr-2 text-darknavy/50">{index + 1}</td>

                      {/* Particulars / Item / Account */}
                      <td className="py-2.5 pr-3">
                        <select
                          value={line.accountCode}
                          onChange={(e) => {
                            const val = e.target.value;
                            const matched = DefaultParticularAccountOptions.find(
                              (opt) => opt.value === val,
                            );
                            handleUpdateLine(line.id, "accountCode", val);
                            if (matched) {
                              handleUpdateLine(line.id, "accountTitle", matched.title);
                            }
                          }}
                          className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                        >
                          {DefaultParticularAccountOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Account Title */}
                      <td className="py-2.5 pr-3 text-darknavy/80">{line.accountTitle}</td>

                      {/* Qty */}
                      <td className="py-2.5 pr-3">
                        <input
                          type="number"
                          min={1}
                          value={line.quantity}
                          onChange={(e) =>
                            handleUpdateLine(line.id, "quantity", Number(e.target.value))
                          }
                          className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                        />
                      </td>

                      {/* Unit Price */}
                      <td className="py-2.5 pr-3">
                        <input
                          type="number"
                          step="0.01"
                          value={line.unitPrice}
                          onChange={(e) =>
                            handleUpdateLine(line.id, "unitPrice", Number(e.target.value))
                          }
                          className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                        />
                      </td>

                      {/* Amount */}
                      <td className="py-2.5 pr-3 font-semibold text-darknavy">
                        {formatCurrency(line.amount, currency)}
                      </td>

                      {/* VAT Type */}
                      <td className="py-2.5 pr-3">
                        <select
                          value={line.vatType}
                          onChange={(e) => handleUpdateLine(line.id, "vatType", e.target.value)}
                          className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                        >
                          {VatTypeOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* EWT Code */}
                      <td className="py-2.5 pr-3">
                        <select
                          value={line.ewtCode}
                          onChange={(e) => handleUpdateLine(line.id, "ewtCode", e.target.value)}
                          className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                        >
                          {EwtCodeOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Responsibility Center */}
                      <td className="py-2.5 pr-3">
                        <select
                          value={line.responsibilityCenter}
                          onChange={(e) =>
                            handleUpdateLine(line.id, "responsibilityCenter", e.target.value)
                          }
                          className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                        >
                          {ResponsibilityCenterOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="py-2.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            title="Duplicate row"
                            onClick={() => handleDuplicateLine(line.id)}
                            className="p-1 text-darknavy/50 hover:text-darknavy"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete row"
                            onClick={() => handleRemoveLine(line.id)}
                            className="p-1 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column (4 of 12 columns) */}
        <div className="flex flex-col gap-6 lg:col-span-4">
          {/* Card: Schedule Preview */}
          <div
            id="schedule-preview-card"
            className="rounded-md border border-darknavy/10 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-2 border-b border-darknavy/10 pb-3">
              <Calendar className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-bold text-darknavy">Schedule Preview</h2>
            </div>
            <p className="mt-2 text-xs text-darknavy/60">
              Next 3 scheduled runs based on the current configuration.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-darknavy/10 text-[11px] font-semibold text-darknavy/60">
                    <th className="pb-2 pr-2">#</th>
                    <th className="pb-2 pr-3">Run Date</th>
                    <th className="pb-2 pr-3">Transaction Date</th>
                    <th className="pb-2">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-darknavy/5 font-medium text-darknavy">
                  {upcomingSchedules.slice(0, 3).map((item, index) => (
                    <tr key={item.id || index}>
                      <td className="py-2.5 pr-2 text-darknavy/60">{item.runNumber}</td>
                      <td className="py-2.5 pr-3 font-semibold text-darknavy">{item.runDate}</td>
                      <td className="py-2.5 pr-3 text-darknavy/70">{item.transactionDate}</td>
                      <td className="py-2.5 font-semibold text-darknavy">
                        {formatCurrency(item.amount, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Card: Validation & Notifications */}
          <div className="rounded-md border border-darknavy/10 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-darknavy/10 pb-3">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-bold text-darknavy">Validation & Notifications</h2>
            </div>
            <p className="mt-2 text-xs text-darknavy/60">
              Set validation rules and notification preferences.
            </p>

            <div className="mt-4 flex flex-col gap-4 text-xs">
              {/* Checkbox 1 */}
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyPreparer}
                  onChange={(e) => setNotifyPreparer(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-darknavy/20 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <span className="font-bold text-darknavy">Notify preparer when generated</span>
                  <p className="text-[11px] text-darknavy/60 mt-0.5">
                    Send a notification to the template creator when a transaction is generated.
                  </p>
                </div>
              </label>

              {/* Checkbox 2 */}
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={routeForApproval}
                  onChange={(e) => setRouteForApproval(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-darknavy/20 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <span className="font-bold text-darknavy">Route for approval automatically</span>
                  <p className="text-[11px] text-darknavy/60 mt-0.5">
                    Generated transactions will be routed to the defined approvers.
                  </p>
                </div>
              </label>

              {/* Checkbox 3 */}
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={preventDuplicates}
                  onChange={(e) => setPreventDuplicates(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-darknavy/20 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <span className="font-bold text-darknavy">Prevent duplicate generation</span>
                  <p className="text-[11px] text-darknavy/60 mt-0.5">
                    System will check for existing transaction before generating.
                  </p>
                </div>
              </label>

              {/* Checkbox 4 */}
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendAlertOnFailure}
                  onChange={(e) => setSendAlertOnFailure(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-darknavy/20 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <span className="font-bold text-darknavy">Send alert on failed run</span>
                  <p className="text-[11px] text-darknavy/60 mt-0.5">
                    Notify designated users when a scheduled run fails.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export const RecurringTransactionsFormPage = RecurringTransactionsActionPage;
