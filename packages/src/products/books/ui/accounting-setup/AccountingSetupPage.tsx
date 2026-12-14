"use client";

import Link from "next/link";
import { CheckCircle2, Sparkles, Upload } from "lucide-react";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useAccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import {
  AccountingSetupCardClassName,
  AccountingSetupStepIcons,
  AccountingSetupSteps,
  OwnChartIncludes,
  OwnChartStep,
  StandardChartIncludes,
  StandardChartStep,
  StandardRecordGroupSteps,
  StandardSetupStepIcons,
  StandardSetupSteps,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AccountDefaultsForm } from "@gr8books/frontend/products/books/ui/financial-setup/account-defaults/AccountDefaultsForm";
import { AccountingSetupSpotlightTutorial } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupSpotlightTutorial";
import { AccountingSetupStepper } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepper";
import { BankAccountsStep } from "@gr8books/frontend/products/books/ui/accounting-setup/BankAccountsStep";
import { ChartUploadStep } from "@gr8books/frontend/products/books/ui/accounting-setup/ChartUploadStep";
import { PartiesStep } from "@gr8books/frontend/products/books/ui/accounting-setup/PartiesStep";
import { RecordsStep } from "@gr8books/frontend/products/books/ui/accounting-setup/RecordsStep";
import { ReviewStep } from "@gr8books/frontend/products/books/ui/accounting-setup/ReviewStep";
import { StandardRecordGroupStep } from "@gr8books/frontend/products/books/ui/accounting-setup/StandardRecordGroupStep";
import { StandardReviewStep } from "@gr8books/frontend/products/books/ui/accounting-setup/StandardReviewStep";

export function AccountingSetupPage() {
  const wizard = useAccountingSetupWizard();
  const { status, statusQuery, showOwnSteps, showStandardSteps, currentStep } = wizard;

  if (statusQuery.isPending) return <div className="p-6">Loading accounting setup...</div>;
  if (statusQuery.error || !status) return <div className="p-6">{getApiErrorMessage(statusQuery.error, "Could not load accounting setup.")}</div>;

  if (!status.canSetUp) {
    return <div className={`${AccountingSetupCardClassName} m-6`}>Your administrator has not finished accounting setup yet.</div>;
  }

  if (status.status === "COMPLETE" && !wizard.result && !wizard.inWizard) {
    return (
      <section className="grid gap-3 text-darknavy">
        <ModuleHeader variant="panel" title="Accounting Setup" titleAs="h1" description="Accounting setup is complete." />
        <div className={AccountingSetupCardClassName}>
          <p className="text-sm">Your Chart of Accounts and its default accounts are ready. You can change them at any time.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link className={moduleHeaderActionClassNames.secondary} href="/books/financial-setup/account-defaults">Default Accounts</Link>
            <Link className={moduleHeaderActionClassNames.primary} href="/books/dashboard">Go to Dashboard</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="grid min-w-0 gap-5 text-black">
      <AccountingSetupSpotlightTutorial />
      <div data-spotlight-id="accounting-setup-header" className="grid gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-black sm:text-3xl">Let&apos;s set up your books</h1>
        <p className="max-w-3xl text-sm text-black/70 sm:text-base">
          A few short steps to set up the Chart of Accounts this company will use. You can change everything later, and Books opens as soon as you
          finish.
        </p>
      </div>

      {wizard.savingDraftAllowed && (
        <div className="flex flex-wrap items-center justify-end gap-3 text-sm text-black/60">
          {wizard.draftSavedAt && (
            <span>Draft saved {new Date(wizard.draftSavedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
          )}
          <button type="button" className={moduleHeaderActionClassNames.secondary} disabled={Boolean(wizard.busy)} onClick={wizard.saveDraftNow}>
            Save draft
          </button>
        </div>
      )}

      <AccountingSetupStepper
        labels={showStandardSteps ? StandardSetupSteps : AccountingSetupSteps}
        icons={showStandardSteps ? StandardSetupStepIcons : AccountingSetupStepIcons}
        currentIndex={wizard.stepperIndex}
        issues={wizard.stepIssues}
        canSelect={wizard.canOpenStep}
        onSelect={wizard.goToStep}
      />
      <AppDialog
        isOpen={wizard.pendingStepIndex !== null}
        isPending={wizard.busy === "reset"}
        {...(wizard.isStartOver
          ? {
              title: "Start over?",
              description: "This deletes the saved Chart of Accounts and its Default Accounts so you can choose a chart again.",
              confirmLabel: "Delete and start over",
              tone: "danger" as const,
            }
          : { title: "Leave without saving?", description: "Your changes on this step are not saved yet.", confirmLabel: "Leave" })}
        onCancel={wizard.cancelLeaveStep}
        onConfirm={wizard.confirmLeaveStep}
      />

      {!showOwnSteps && !showStandardSteps && (
        <div className="grid gap-2">
          <h2 className="text-lg font-semibold text-black">How would you like to start?</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className={`${AccountingSetupCardClassName} flex flex-col gap-4`} data-spotlight-id="accounting-setup-standard">
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-12 items-center justify-center rounded-xl bg-skyblue/15 text-black">
                  <Sparkles aria-hidden className="size-6" />
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Quickest · ready-made chart</span>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-black">Use the standard Chart of Accounts</h3>
                <p className="mt-1 text-sm text-black/70">A ready-made chart that fits most businesses. Everything is filled in for you, and you can edit it later.</p>
              </div>
              <ul className="grid gap-2 text-sm text-black">
                {StandardChartIncludes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className={`${moduleHeaderActionClassNames.primary} mt-auto w-full justify-center sm:w-auto sm:self-start`}
                disabled={Boolean(wizard.busy)}
                onClick={() => void wizard.chooseStandardChart()}
              >
                {wizard.busy === "standard" ? "Creating..." : "Use the standard chart"}
              </button>
            </div>
            <div className={`${AccountingSetupCardClassName} flex flex-col gap-4`} data-spotlight-id="accounting-setup-own">
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-12 items-center justify-center rounded-xl bg-black/5 text-black">
                  <Upload aria-hidden className="size-6" />
                </span>
                <span className="rounded-full bg-black/5 px-3 py-1 text-xs font-semibold text-black/70">Guided · 6 steps</span>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-black">Use my own Chart of Accounts</h3>
                <p className="mt-1 text-sm text-black/70">Bring your chart from any Excel file, even an export from your old system, and keep your account codes.</p>
              </div>
              <ul className="grid gap-2 text-sm text-black">
                {OwnChartIncludes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className={`${moduleHeaderActionClassNames.secondary} mt-auto w-full justify-center sm:w-auto sm:self-start`}
                disabled={Boolean(wizard.busy)}
                onClick={wizard.chooseOwnChart}
              >
                Set up my own chart
              </button>
            </div>
          </div>
        </div>
      )}

      {showOwnSteps && currentStep === OwnChartStep.chart && <ChartUploadStep wizard={wizard} />}

      {showOwnSteps && currentStep === OwnChartStep.defaultAccounts && (
        <>
          <div className={AccountingSetupCardClassName}>
            <h2 className="text-lg font-semibold">Default Accounts</h2>
            <p className="mt-1 text-sm text-black/70">
              Choose the account each module uses, including the accounts used to post VAT and withholding taxes. Accounts marked * are
              required.{" "}
              {wizard.recommendationsLoading
                ? "Getting suggestions from your chart..."
                : wizard.recommendations?.source === "AI"
                  ? "AI suggestions are filled in; check them before saving."
                  : wizard.recommendations
                    ? "Suggestions from your account groups are filled in; check them before saving."
                    : ""}
            </p>
          </div>
          <AccountDefaultsForm
            key={`${currentStep}-${wizard.recommendations ? "suggested" : "plain"}`}
            // The wizard's Default Accounts step also sets Cash on Hand (edited later in Cash Voucher Settings).
            scope="setup"
            mode="wizard"
            suggestedAccountIds={wizard.suggestedAccountIds}
            saveLabel="Save and continue"
            onDirtyChange={wizard.setStepDirty}
            onSaved={() => {
              void wizard.refreshStatus();
              wizard.setStep(currentStep + 1);
            }}
          />
        </>
      )}

      {showOwnSteps && currentStep === OwnChartStep.records && <RecordsStep wizard={wizard} />}
      {showOwnSteps && currentStep === OwnChartStep.bankAccounts && <BankAccountsStep wizard={wizard} />}
      {showOwnSteps && currentStep === OwnChartStep.parties && <PartiesStep wizard={wizard} />}
      {showOwnSteps && currentStep === OwnChartStep.review && <ReviewStep wizard={wizard} />}

      {showStandardSteps && currentStep === StandardChartStep.defaultAccounts && (
        <>
          <div className={AccountingSetupCardClassName}>
            <h2 className="text-lg font-semibold">Default Accounts</h2>
            <p className="mt-1 text-sm text-black/70">
              The standard chart filled in the account each module uses, including the accounts used to post VAT and withholding taxes. Check
              them and change any you need. Accounts marked * are required.
            </p>
          </div>
          <AccountDefaultsForm
            key="standard-default-accounts"
            scope="setup"
            mode="wizard"
            saveLabel="Save and continue"
            onDirtyChange={wizard.setStepDirty}
            onSaved={() => {
              void wizard.refreshStatus();
              wizard.setStep(currentStep + 1);
            }}
          />
        </>
      )}
      {showStandardSteps && StandardRecordGroupSteps[currentStep - StandardChartStep.firstGroup] && (
        <StandardRecordGroupStep
          key={currentStep}
          wizard={wizard}
          group={StandardRecordGroupSteps[currentStep - StandardChartStep.firstGroup]}
        />
      )}
      {showStandardSteps && currentStep === StandardChartStep.bankAccounts && <BankAccountsStep wizard={wizard} />}
      {showStandardSteps && currentStep === StandardChartStep.parties && <PartiesStep wizard={wizard} />}
      {showStandardSteps && currentStep === StandardChartStep.review && <StandardReviewStep wizard={wizard} />}
    </section>
  );
}
