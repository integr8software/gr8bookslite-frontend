"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2, Sparkles, Upload } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useAccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import {
  AccountingSetupCardClassName,
  OwnChartIncludes,
  RecordGroupStepIds,
  SetupSteps,
  StandardChartIncludes,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AccountDefaultsForm } from "@gr8books/frontend/products/books/ui/financial-setup/account-defaults/AccountDefaultsForm";
import { AccountingSetupSpotlightTutorial } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupSpotlightTutorial";
import { accountingSetupTourId } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupSpotlightData";
import { AccountingSetupLoading } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupLoading";
import { AccountingSetupStepper } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepper";
import { BankAccountsStep } from "@gr8books/frontend/products/books/ui/accounting-setup/BankAccountsStep";
import { ChartUploadStep } from "@gr8books/frontend/products/books/ui/accounting-setup/ChartUploadStep";
import { PartiesStep } from "@gr8books/frontend/products/books/ui/accounting-setup/PartiesStep";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";
import { ItemCategoryTreeStep } from "@gr8books/frontend/products/books/ui/accounting-setup/ItemCategoryTreeStep";
import { RecordGroupStep } from "@gr8books/frontend/products/books/ui/accounting-setup/RecordGroupStep";
import { SetupHelp } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupHelp";
import { SetupReviewStep } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupReviewStep";
import { StandardChartStep } from "@gr8books/frontend/products/books/ui/accounting-setup/StandardChartStep";

export function AccountingSetupPage() {
  const wizard = useAccountingSetupWizard();
  const { status, statusQuery, showOwnSteps, showStandardSteps, showSteps, currentStepId } = wizard;
  const group = showSteps ? RecordGroupStepIds.find((id) => id === currentStepId) : undefined;
  const pendingStartOver = wizard.pendingAction?.kind === "startOver";
  // A new step opens at the top of the wizard; the page keeps no scroll position from the step before.
  const topRef = useRef<HTMLElement>(null);
  const isFirstStep = useRef(true);
  useEffect(() => {
    if (isFirstStep.current) {
      isFirstStep.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ block: "start" });
  }, [currentStepId]);

  if (statusQuery.error) return <div className="p-6">{getApiErrorMessage(statusQuery.error, "Could not load accounting setup.")}</div>;
  if (!status || !wizard.ready) return <AccountingSetupLoading />;

  if (!status.canSetUp) {
    return <div className={`${AccountingSetupCardClassName} m-6`}>Your administrator has not finished accounting setup yet.</div>;
  }

  // A finished setup is closed: AccountingSetupGuard sends this page to the dashboard (decision 2026-12-16).
  if (status.status === "COMPLETE") return <AccountingSetupLoading />;

  return (
    <section ref={topRef} className="accounting-setup grid min-w-0 scroll-mt-4 gap-5 text-black">
      <AccountingSetupSpotlightTutorial tourId={accountingSetupTourId(wizard)} />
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
        labels={SetupSteps.map((step) => step.label)}
        icons={SetupSteps.map((step) => step.icon)}
        currentIndex={wizard.currentIndex}
        issues={wizard.stepIssues}
        canSelect={wizard.canOpenStep}
        onSelect={wizard.goToStep}
      />
      <AppDialog
        isOpen={wizard.pendingAction !== null}
        isPending={wizard.busy === "reset"}
        {...(pendingStartOver && !wizard.hasChart
          ? {
              title: "Start over?",
              description: "This clears the uploaded workbook, its column mapping and your edits so you can choose a chart again. Nothing has been saved yet.",
              confirmLabel: "Clear and start over",
              tone: "danger" as const,
            }
          : pendingStartOver
          ? {
              title: "Start over?",
              description:
                "This deletes the saved Chart of Accounts and its Default Accounts so you can choose a chart again. Bank accounts and parties already saved are not deleted; while they use the chart, start over is refused.",
              confirmLabel: "Delete and start over",
              tone: "danger" as const,
            }
          : { title: "Leave without saving?", description: "Your changes on this step are not saved yet.", confirmLabel: "Leave" })}
        onCancel={wizard.cancelPendingAction}
        onConfirm={wizard.confirmPendingAction}
      />

      {!showSteps && (
        <div className="grid gap-2">
          <h2 className="text-lg font-semibold text-black">How would you like to start?</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className={`${AccountingSetupCardClassName} flex flex-col gap-4`} data-spotlight-id="accounting-setup-standard">
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-12 items-center justify-center bg-skyblue/15 text-black">
                  <Sparkles aria-hidden className="size-6" />
                </span>
                <span className="bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Quickest · ready-made chart</span>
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
                <span className="flex size-12 items-center justify-center bg-black/5 text-black">
                  <Upload aria-hidden className="size-6" />
                </span>
                <span className="bg-black/5 px-3 py-1 text-xs font-semibold text-black/70">Guided · your own file</span>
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

      {showOwnSteps && currentStepId === "chart" && (wizard.hasChart ? <StandardChartStep wizard={wizard} /> : <ChartUploadStep wizard={wizard} />)}
      {showStandardSteps && currentStepId === "chart" && <StandardChartStep wizard={wizard} />}

      {showSteps && currentStepId === "defaultAccounts" && (
        <>
          <div data-spotlight-id="accounting-setup-step-intro" className={AccountingSetupCardClassName}>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold">Default Accounts</h2>
              <SetupHelp title="Default Accounts">
                The account each module uses: cash (Cash on Hand and Cash in Bank groups, Petty Cash Fund and Revolving Fund), discounts, item
                categories, parties and taxes. This step cannot be skipped: accounts marked * are required before the next steps open. The Cash in Bank Group is used to suggest
                bank accounts. Suggestions only fill empty fields; a suggestion that replaces an account waits for you to apply it.
              </SetupHelp>
            </div>
            <p className="mt-1 text-sm text-black/70">
              {showStandardSteps
                ? "The standard chart filled these in. Check them and change any you need."
                : wizard.recommendationsLoading
                  ? "Getting suggestions from your chart..."
                  : wizard.recommendationsError
                    ? "Suggestions are not available right now. Choose each account yourself."
                    : wizard.recommendations?.source === "AI"
                      ? "AI suggestions fill the empty fields; check them before saving."
                      : wizard.recommendations
                        ? "Suggestions from your account groups fill the empty fields; check them before saving."
                        : "Choose the account each module uses."}
            </p>
          </div>
          <div data-spotlight-id="accounting-setup-step-table" className="min-w-0">
            <AccountDefaultsForm
              key={showStandardSteps ? "standard-default-accounts" : `own-default-accounts-${wizard.recommendations ? "suggested" : "plain"}`}
              // The wizard's Default Accounts step also sets Cash on Hand (edited later in Cash Voucher Settings).
              scope="setup"
              mode="wizard"
              suggestedAccountIds={showOwnSteps && wizard.recommendations ? wizard.suggestedAccountIds : undefined}
              saveLabel="Save and continue"
              onDirtyChange={wizard.setStepDirty}
              onMissingCountChange={wizard.setDefaultAccountsLiveMissing}
              onSaved={() => void wizard.continueAfterDefaultAccounts()}
              renderActions={(actions) => (
                // No skip (decision 2026-12-16): the steps after this one open once every required account is saved.
                <AccountingSetupStepFooter bare onBack={() => wizard.goToStepId("chart")}>
                  {actions}
                </AccountingSetupStepFooter>
              )}
            />
          </div>
        </>
      )}

      {group && <RecordGroupStep key={group} wizard={wizard} group={group} />}
      {showSteps && currentStepId === "bankAccounts" && <BankAccountsStep wizard={wizard} />}
      {showSteps && currentStepId === "parties" && <PartiesStep wizard={wizard} />}
      {showSteps && currentStepId === "ITEM_CATEGORIES" && <ItemCategoryTreeStep wizard={wizard} />}
      {showSteps && currentStepId === "review" && <SetupReviewStep wizard={wizard} />}
    </section>
  );
}
