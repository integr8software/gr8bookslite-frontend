"use client";

import { useEffect, useRef, useState } from "react";
import { useAccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import {
  AccountingSetupCardClassName,
  MainSetupSteps,
  MaintenanceStepIds,
  mainSetupStepIndex,
  RecordGroupStepIds,
  setupStepIndex,
  SetupSteps,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AccountDefaultsForm } from "@gr8books/frontend/products/books/ui/financial-setup/account-defaults/AccountDefaultsForm";
import { AccountingSetupSpotlightTutorial } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupSpotlightTutorial";
import { accountingSetupTourId } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupSpotlightData";
import { AccountingSetupLoading } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupLoading";
import { AccountingSetupStepper } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepper";
import { BankAccountsStep } from "@gr8books/frontend/products/books/ui/accounting-setup/BankAccountsStep";
import { ChartChoiceStep } from "@gr8books/frontend/products/books/ui/accounting-setup/ChartChoiceStep";
import { ChartUploadStep } from "@gr8books/frontend/products/books/ui/accounting-setup/ChartUploadStep";
import { PartiesStep } from "@gr8books/frontend/products/books/ui/accounting-setup/PartiesStep";
import {
  AccountingSetupBarClassName,
  AccountingSetupBarContext,
  AccountingSetupStepFooter,
} from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";
import { ItemCategoryTreeStep } from "@gr8books/frontend/products/books/ui/accounting-setup/ItemCategoryTreeStep";
import { RecordGroupStep } from "@gr8books/frontend/products/books/ui/accounting-setup/RecordGroupStep";
import { SetupHelp } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupHelp";
import { AiSuggestionStatus } from "@gr8books/frontend/products/books/ui/accounting-setup/AiSuggestionStatus";
import { SetupLoadError } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupLoadError";
import { SetupSectionList } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupSectionList";
import { SetupReviewStep } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupReviewStep";
import { StandardChartStep } from "@gr8books/frontend/products/books/ui/accounting-setup/StandardChartStep";

export function AccountingSetupPage() {
  const wizard = useAccountingSetupWizard();
  const { status, statusQuery, showOwnSteps, showStandardSteps, showSteps, currentStepId } = wizard;
  const group = showSteps ? RecordGroupStepIds.find((id) => id === currentStepId) : undefined;
  const inMaintenance = showSteps && MaintenanceStepIds.includes(currentStepId);
  const maintenanceItems = MaintenanceStepIds.map((id) => {
    const recordGroup = RecordGroupStepIds.find((item) => item === id);
    const attention = wizard.stepIssues[setupStepIndex(id)] !== null || (recordGroup !== undefined && wizard.groupSummary(recordGroup).incomplete > 0);
    return { id, label: SetupSteps[setupStepIndex(id)].label, attention };
  });
  const mainIndex = mainSetupStepIndex(currentStepId);
  const pendingStartOver = wizard.pendingAction?.kind === "startOver";
  const [bar, setBar] = useState<HTMLElement | null>(null);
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

  if (statusQuery.error)
    return (
      <div className="p-6">
        <SetupLoadError error={statusQuery.error} fallback="Could not load accounting setup." onRetry={() => void statusQuery.refetch()} />
      </div>
    );
  if (!status || !wizard.ready) return <AccountingSetupLoading />;

  if (!status.canSetUp) {
    return <div className={`${AccountingSetupCardClassName} m-6`}>Your administrator has not finished accounting setup yet.</div>;
  }

  // A finished setup is closed: AccountingSetupGuard sends this page to the dashboard (decision 2026-12-16).
  if (status.status === "COMPLETE") return <AccountingSetupLoading />;

  return (
    <section ref={topRef} className="accounting-setup grid min-w-0 scroll-mt-4 gap-5 text-black">
      {/* Waits while a file is read, so the preview's tour opens on the finished preview. */}
      {wizard.busy !== "workbook" && <AccountingSetupSpotlightTutorial tourId={accountingSetupTourId(wizard)} ownChart={showOwnSteps} />}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div data-spotlight-id="accounting-setup-header" className="grid gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-black sm:text-3xl">
            Accounting Setup
          </h1>
          {!showSteps && (
            <p className="max-w-3xl text-sm text-black/70 sm:text-base">
              Let&apos;s set up your books. A few short steps to set up the Chart of Accounts this company will use. You can change everything later, and Books opens as soon as
              you finish.
            </p>
          )}
        </div>
        {wizard.savingDraftAllowed && wizard.draftSavedAt && (
          <span className="text-sm text-black/60">
            Draft saved {new Date(wizard.draftSavedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
          </span>
        )}
      </div>

      <AccountingSetupStepper
        steps={MainSetupSteps.map(({ id, label }) => ({
          label,
          issue: (MaintenanceStepIds.includes(id) ? MaintenanceStepIds : [id]).map((item) => wizard.stepIssues[setupStepIndex(item)]).find(Boolean) ?? null,
          canOpen: mainSetupStepIndex(id) !== mainIndex && wizard.canOpenStep(setupStepIndex(id)),
        }))}
        currentIndex={mainIndex}
        onSelect={(index) => wizard.goToStepId(MainSetupSteps[index].id)}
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
                "This deletes the saved Chart of Accounts and its Default Accounts, and clears what you entered in every step, so you can choose a chart again. Bank accounts and parties already saved are not deleted; while they use the chart, start over is refused.",
              confirmLabel: "Delete and start over",
              tone: "danger" as const,
            }
          : { title: "Leave without saving?", description: "Your changes on this step are not saved yet.", confirmLabel: "Leave" })}
        onCancel={wizard.cancelPendingAction}
        onConfirm={wizard.confirmPendingAction}
      />

      <AccountingSetupBarContext value={bar}>
      {!showSteps && <ChartChoiceStep wizard={wizard} />}

      {showOwnSteps && currentStepId === "chart" && (wizard.hasChart ? <StandardChartStep wizard={wizard} /> : <ChartUploadStep wizard={wizard} />)}
      {showStandardSteps && currentStepId === "chart" && <StandardChartStep wizard={wizard} />}

      {showSteps && currentStepId === "defaultAccounts" && (
        <>
          <div data-spotlight-id="accounting-setup-step-intro" className="flex flex-wrap items-center gap-2">
            <SetupHelp title="Default Accounts">
              The account each module uses: cash (Cash on Hand and Cash in Bank groups, Petty Cash Fund and Revolving Fund), discounts, item
              categories, parties and taxes. This step cannot be skipped: accounts marked * are required before Maintenance opens. The Cash in Bank Group is used to suggest
              bank accounts. Suggestions only fill empty fields; a suggestion that replaces an account waits for you to apply it.
            </SetupHelp>
            <p className="order-first text-sm text-black/70">
              {showStandardSteps
                ? "The standard chart filled these in. Check them and change any you need."
                : wizard.recommendationsLoading || wizard.recommendationsError
                  ? "Choose the account each module uses."
                  : wizard.recommendations?.source === "AI"
                    ? "AI suggestions fill the empty fields; check them before saving."
                    : wizard.recommendations
                      ? "Suggestions from your account groups fill the empty fields; check them before saving."
                      : "Choose the account each module uses."}
            </p>
          </div>
          {showOwnSteps && (
            <AiSuggestionStatus
              loading={wizard.recommendationsLoading}
              loadingText="AI is matching your chart to these accounts. You can already choose accounts yourself."
              failedText={
                !wizard.recommendationsFailed
                  ? null
                  : wizard.recommendations
                    ? "AI did not answer, so the suggestions come from your account groups only."
                    : "Suggestions are not available right now. Choose each account yourself, or try again."
              }
              onRetry={wizard.retryRecommendations}
            />
          )}
          <div data-spotlight-id="accounting-setup-step-table" className="min-w-0">
            <AccountDefaultsForm
              // Not keyed by the suggestions: accounts picked while AI is still running must stay when its answer arrives.
              key={showStandardSteps ? "standard-default-accounts" : "own-default-accounts"}
              suggestionsLoading={showOwnSteps && wizard.recommendationsLoading}
              // The wizard's Default Accounts step also sets Cash on Hand (edited later in Cash Voucher Settings).
              scope="setup"
              mode="wizard"
              suggestedAccountIds={showOwnSteps && wizard.recommendations ? wizard.suggestedAccountIds : undefined}
              saveLabel="Save and continue"
              onDirtyChange={wizard.setStepDirty}
              onMissingCountChange={wizard.setDefaultAccountsLiveMissing}
              onSaved={() => void wizard.continueAfterDefaultAccounts()}
              renderActions={(actions) => (
                // No skip (decision 2026-12-16): Maintenance opens once every required account is saved.
                <AccountingSetupStepFooter wizard={wizard} onBack={() => wizard.goToStepId("chart")}>
                  {actions}
                </AccountingSetupStepFooter>
              )}
            />
          </div>
        </>
      )}

      {showSteps && (inMaintenance || currentStepId === "review") && wizard.accountsLoadError && (
        <SetupLoadError error={wizard.accountsLoadError} fallback="Could not load your accounts." onRetry={wizard.retryAccounts} />
      )}
      {inMaintenance && (
        <div className="grid min-w-0 items-start gap-3 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <div data-spotlight-id="accounting-setup-maintenance-lists" className="min-w-0">
            <SetupSectionList label="Maintenance lists" items={maintenanceItems} currentId={currentStepId} onSelect={wizard.goToStepId} />
          </div>
          {group && <RecordGroupStep key={group} wizard={wizard} group={group} />}
          {currentStepId === "bankAccounts" && <BankAccountsStep wizard={wizard} />}
          {currentStepId === "parties" && <PartiesStep wizard={wizard} />}
          {currentStepId === "ITEM_CATEGORIES" && <ItemCategoryTreeStep wizard={wizard} />}
        </div>
      )}
      {showSteps && currentStepId === "review" && <SetupReviewStep wizard={wizard} />}
      </AccountingSetupBarContext>
      <div ref={setBar} className={AccountingSetupBarClassName} />
    </section>
  );
}
