"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Calendar, FileText, Save } from "lucide-react";
import { useRecurringTransactionsFormPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/recurring-transactions/useRecurringTransactionsFormPage";
import { RecurringTransactionsEditHref, RecurringTransactionsHref } from "@gr8books/frontend/products/books/constants/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { RecurringTransactionsDefaultEntriesCard } from "./components/RecurringTransactionsDefaultEntriesCard";
import { RecurringTransactionsSchedulePreviewCard } from "./components/RecurringTransactionsSchedulePreviewCard";
import { RecurringTransactionsScheduleRulesCard } from "./components/RecurringTransactionsScheduleRulesCard";
import { RecurringTransactionsTemplateDetailsCard } from "./components/RecurringTransactionsTemplateDetailsCard";
import { RecurringTransactionsValidationCard } from "./components/RecurringTransactionsValidationCard";

export function RecurringTransactionsActionPage() {
  const pathname = usePathname();
  const isView = pathname.includes("/view/");
  const recordId = pathname.split("/").at(-1) ?? "";
  const [saveAsDraft, setSaveAsDraft] = useState<boolean | null>(null);
  const {
    isEdit,
    recordMissing,
    templateStatus,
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
    handleSave,
  } = useRecurringTransactionsFormPage();

  const title = isView ? templateName || "Recurring Template" : isEdit ? "Edit Recurring Template" : "New Recurring Template";

  useEffect(() => {
    const firstField = Object.keys(errors)[0];
    if (!firstField) return;
    const target = document.getElementById(`recurring-${firstField}`) ?? document.getElementById("recurring-form-errors");
    target?.focus();
    target?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [errors]);

  if (recordMissing) return <div className="rounded-lg border border-darknavy/10 bg-white p-6 text-sm text-darknavy"><h1 className="font-bold">Template not found</h1><p className="mt-2 text-darknavy/60">This recurring template is unavailable in this browser.</p><Link href={RecurringTransactionsHref} className="mt-4 inline-block text-skyblue underline">Back to Recurring Transactions</Link></div>;

  return (
    <section className="grid gap-3 text-darknavy">
      <ModuleHeader variant="panel" titleAs="h1" title={<span className="flex flex-wrap items-center gap-2">{title}<span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">{templateStatus}</span></span>}
        description="Configure a reusable schedule for accounting documents. Schedule preview does not create transactions."
        eyebrow="Accounting / Transactions"
        actions={<>
          <Link href={RecurringTransactionsHref} className={moduleHeaderActionClassNames.secondary}><ArrowLeft className="h-4 w-4" />Back</Link>
          {isView ? <Link href={RecurringTransactionsEditHref(recordId)} className={moduleHeaderActionClassNames.primary}>Edit Template</Link> : <>
            <button type="button" disabled={isSubmitting} onClick={() => setSaveAsDraft(true)} className={moduleHeaderActionClassNames.secondary}><FileText className="h-4 w-4" />Save as Draft</button>
            <button type="button" onClick={() => document.getElementById("schedule-preview-card")?.scrollIntoView({ behavior: "smooth" })} className={moduleHeaderActionClassNames.secondary}><Calendar className="h-4 w-4" />Preview Schedule</button>
            <button type="button" disabled={isSubmitting} onClick={() => setSaveAsDraft(false)} className={moduleHeaderActionClassNames.primary}><Save className="h-4 w-4" />Save Template</button>
          </>}
        </>}
      />
      {Object.keys(errors).length > 0 && <div id="recurring-form-errors" tabIndex={-1} role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800"><strong>Review these fields:</strong> {Object.values(errors).join(" Â· ")}</div>}

      {/* Main Two-Column Content Layout */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        {/* Left Column (8 of 12 columns) */}
        <div className="flex flex-col gap-3 lg:col-span-8">
          <TransactionSection number={1} title="Template Details" flush collapsible>
          <fieldset disabled={isView} className="min-w-0">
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
          </fieldset>
          </TransactionSection>

          <TransactionSection number={2} title="Schedule Rules" flush collapsible>
          <fieldset disabled={isView} className="min-w-0">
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
            errors={errors}
          />
          </fieldset>
          </TransactionSection>

          <TransactionSection number={3} title="Default Entries" flush collapsible>
          <fieldset disabled={isView} className="min-w-0">
          <RecurringTransactionsDefaultEntriesCard
            entries={entries}
            currency={currency}
            handleAddLine={handleAddLine}
            handleDuplicateLine={handleDuplicateLine}
            handleRemoveLine={handleRemoveLine}
            handleUpdateLine={handleUpdateLine}
          />
          </fieldset>
          </TransactionSection>
        </div>

        {/* Right Column (4 of 12 columns) */}
        <div className="flex flex-col gap-3 lg:col-span-4">
          <TransactionSection number={4} title="Schedule Preview" flush collapsible>
          <RecurringTransactionsSchedulePreviewCard
            upcomingSchedules={upcomingSchedules}
            currency={currency}
          />
          </TransactionSection>

          <TransactionSection number={5} title="Approval & Notifications" flush collapsible>
          <fieldset disabled={isView} className="min-w-0">
          <RecurringTransactionsValidationCard
            notifyPreparer={notifyPreparer}
            setNotifyPreparer={setNotifyPreparer}
            routeForApproval={routeForApproval}
            setRouteForApproval={setRouteForApproval}
            sendAlertOnFailure={sendAlertOnFailure}
            setSendAlertOnFailure={setSendAlertOnFailure}
          />
          </fieldset>
          </TransactionSection>
        </div>
      </div>
      {isView && <TransactionSection number={6} title="Generated Documents & Audit" flush collapsible>
        <div className="rounded-md border border-darknavy/10 bg-white p-4 text-sm text-darknavy/60">
          Generated document links and the template audit trail are unavailable in the local preview. This template has not posted an accounting entry.
        </div>
      </TransactionSection>}
      <AppDialog isOpen={saveAsDraft !== null} title={saveAsDraft ? "Save template as draft?" : "Save recurring template?"}
        description={saveAsDraft ? "Save this template as a local draft?" : "Save this recurring template in the local preview? This will not generate or post documents."}
        confirmLabel={saveAsDraft ? "Save as Draft" : "Save Template"} tone="success"
        onCancel={() => setSaveAsDraft(null)} onConfirm={() => { handleSave(Boolean(saveAsDraft)); setSaveAsDraft(null); }} />
    </section>
  );
}

export const RecurringTransactionsFormPage = RecurringTransactionsActionPage;
