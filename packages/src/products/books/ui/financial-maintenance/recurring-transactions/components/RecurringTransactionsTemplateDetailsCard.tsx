import { FileText, X } from "lucide-react";
import {
  CurrencyOptions,
  GenerationModeOptions,
  PartyLookupOptions,
  ProjectLookupOptions,
  ResponsibilityCenterOptions,
  TransactionTypeOptions,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";
import type {
  RecurringGenerationMode,
  RecurringTransactionType,
} from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";

type RecurringTransactionsTemplateDetailsCardProps = {
  templateName: string;
  setTemplateName: (value: string) => void;
  generationMode: RecurringGenerationMode;
  setGenerationMode: (value: RecurringGenerationMode) => void;
  transactionType: RecurringTransactionType;
  setTransactionType: (value: RecurringTransactionType) => void;
  responsibilityCenter: string;
  setResponsibilityCenter: (value: string) => void;
  party: string;
  setParty: (value: string) => void;
  currency: string;
  setCurrency: (value: string) => void;
  exchangeRate: number;
  setExchangeRate: (value: number) => void;
  projectCostCenter: string;
  setProjectCostCenter: (value: string) => void;
  referenceDescription: string;
  setReferenceDescription: (value: string) => void;
  amount: number;
  setAmount: (value: number) => void;
  remarks: string;
  setRemarks: (value: string) => void;
  isActive: boolean;
  setIsActive: (value: boolean) => void;
  errors: Record<string, string>;
};

export function RecurringTransactionsTemplateDetailsCard({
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
  remarks,
  setRemarks,
  isActive,
  setIsActive,
  errors,
}: RecurringTransactionsTemplateDetailsCardProps) {
  return (
    <div className="rounded-md border border-darknavy/10 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2 border-b border-darknavy/10 pb-3">
        <FileText className="h-4 w-4 text-blue-600" />
        <h2 className="text-sm font-bold text-darknavy">Template Details</h2>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Template Name */}
        <div className="flex flex-col gap-1">
          <label htmlFor="recurring-templateName" className="text-xs font-semibold text-darknavy">
            Template Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="recurring-templateName"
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
            <span className="text-[11px] font-medium text-red-500">{errors.templateName}</span>
          )}
        </div>

        {/* Generation Mode */}
        <div className="flex flex-col gap-1">
          <label htmlFor="recurring-generationMode" className="text-xs font-semibold text-darknavy">
            Generation Mode <span className="text-red-500">*</span>
          </label>
          <select
            id="recurring-generationMode"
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
          {errors.generationMode && <span role="alert" className="text-[11px] text-red-600">{errors.generationMode}</span>}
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
          <label htmlFor="recurring-party" className="text-xs font-semibold text-darknavy">
            Party / Customer / Supplier {transactionType !== "Journal Entry" && <span className="text-red-500">*</span>}
          </label>
          <div className="relative flex items-center">
            <select
              id="recurring-party"
              value={party}
              onChange={(e) => setParty(e.target.value)}
              className="h-10 w-full rounded-md border border-darknavy/15 bg-white px-3 pr-8 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Select a party</option>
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
          {errors.party && <span role="alert" className="text-[11px] text-red-600">{errors.party}</span>}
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
          <label htmlFor="recurring-amount" className="text-xs font-semibold text-darknavy">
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
              id="recurring-amount"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="h-10 w-full rounded-r-md border border-darknavy/15 bg-white px-3 text-xs font-semibold text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          {errors.amount && <span role="alert" className="text-[11px] text-red-600">{errors.amount}</span>}
        </div>

        {/* Reference / Description */}
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor="recurring-referenceDescription" className="text-xs font-semibold text-darknavy">
            Reference / Description <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="recurring-referenceDescription"
            value={referenceDescription}
            onChange={(e) => setReferenceDescription(e.target.value)}
            placeholder="e.g. Monthly office rental expense - Main Office"
            className="h-10 rounded-md border border-darknavy/15 bg-white px-3 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
          {errors.referenceDescription && <span role="alert" className="text-[11px] text-red-600">{errors.referenceDescription}</span>}
        </div>

        {/* Remarks */}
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

        {/* Active Template Switch Toggle */}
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
  );
}
