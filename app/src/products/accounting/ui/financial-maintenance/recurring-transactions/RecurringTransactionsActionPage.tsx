"use client";

import { ArrowLeft, Calendar, FileText, Save } from "lucide-react";
import { useRecurringTransactionsFormPage } from "@/app/src/products/accounting/hooks/financial-maintenance/recurring-transactions/useRecurringTransactionsFormPage";
import type { RecurringTransactionFormTab } from "@/app/src/products/accounting/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";
import { RecurringTransactionsDefaultEntriesCard } from "./components/RecurringTransactionsDefaultEntriesCard";
import { RecurringTransactionsSchedulePreviewCard } from "./components/RecurringTransactionsSchedulePreviewCard";
import { RecurringTransactionsScheduleRulesCard } from "./components/RecurringTransactionsScheduleRulesCard";
import { RecurringTransactionsTemplateDetailsCard } from "./components/RecurringTransactionsTemplateDetailsCard";
import { RecurringTransactionsValidationCard } from "./components/RecurringTransactionsValidationCard";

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
          <RecurringTransactionsTemplateDetailsCard
            templateName={templateName}
            setTemplateName={setTemplateName}
            generationMode={generationMode}
            setGenerationMode={setGenerationMode}
            transactionType={transactionType}
            setTransactionType={setTransactionType}
            responsibilityCenter={responsibilityCenter}
            setResponsibilityCenter={setResponsibilityCenter}
            party={party}
            setParty={setParty}
            currency={currency}
            setCurrency={setCurrency}
            exchangeRate={exchangeRate}
            setExchangeRate={setExchangeRate}
            projectCostCenter={projectCostCenter}
            setProjectCostCenter={setProjectCostCenter}
            referenceDescription={referenceDescription}
            setReferenceDescription={setReferenceDescription}
            amount={amount}
            setAmount={setAmount}
            isActive={isActive}
            setIsActive={setIsActive}
            remarks={remarks}
            setRemarks={setRemarks}
            errors={errors}
          />

          <RecurringTransactionsScheduleRulesCard
            frequency={frequency}
            setFrequency={setFrequency}
            repeatEvery={repeatEvery}
            setRepeatEvery={setRepeatEvery}
            dayOfMonth={dayOfMonth}
            setDayOfMonth={setDayOfMonth}
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            noEndDate={noEndDate}
            setNoEndDate={setNoEndDate}
            nextRunDate={nextRunDate}
            skipWeekendsHolidays={skipWeekendsHolidays}
            setSkipWeekendsHolidays={setSkipWeekendsHolidays}
            autoPauseOnFailure={autoPauseOnFailure}
            setAutoPauseOnFailure={setAutoPauseOnFailure}
          />

          <RecurringTransactionsDefaultEntriesCard
            entries={entries}
            currency={currency}
            handleAddLine={handleAddLine}
            handleDuplicateLine={handleDuplicateLine}
            handleRemoveLine={handleRemoveLine}
            handleUpdateLine={handleUpdateLine}
          />
        </div>

        {/* Right Column (4 of 12 columns) */}
        <div className="flex flex-col gap-6 lg:col-span-4">
          <RecurringTransactionsSchedulePreviewCard
            upcomingSchedules={upcomingSchedules}
            currency={currency}
          />

          <RecurringTransactionsValidationCard
            notifyPreparer={notifyPreparer}
            setNotifyPreparer={setNotifyPreparer}
            routeForApproval={routeForApproval}
            setRouteForApproval={setRouteForApproval}
            preventDuplicates={preventDuplicates}
            setPreventDuplicates={setPreventDuplicates}
            sendAlertOnFailure={sendAlertOnFailure}
            setSendAlertOnFailure={setSendAlertOnFailure}
          />
        </div>
      </div>
    </section>
  );
}

export const RecurringTransactionsFormPage = RecurringTransactionsActionPage;
