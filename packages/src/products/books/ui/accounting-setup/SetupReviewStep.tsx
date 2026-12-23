import { isSetupBankRowIncluded } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupTreeData";
import { CheckCircle2, CircleMinus, TriangleAlert } from "lucide-react";
import { useRef } from "react";
import toast from "react-hot-toast";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { formatCount, joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import {
  AccountingSetupStepCardClassName,
  RecordGroupStepIds,
  RecordKindByGroup,
  StandardRecordGroupLabels,
  SetupRowStatus,
  TransactionTypeStepIds,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { categoryNewAccounts, countCategoryNodes } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupTreeData";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { useItemCategoryAccountsPreview } from "@gr8books/frontend/products/books/hooks/accounting-setup/useItemCategoryAccountsPreview";
import type { SetupStepId, StandardRecordGroup } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";
import { SetupLoadError } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupLoadError";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";
import { SetupHelp } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupHelp";
import { AiSuggestionStatus } from "@gr8books/frontend/products/books/ui/accounting-setup/AiSuggestionStatus";

type SummaryRow = { label: string; stepId: SetupStepId; value: string; state: "done" | "attention" | "none"; detail?: string };

const StatusPills = {
  done: { icon: CheckCircle2, className: "bg-emerald-50 text-emerald-800" },
  attention: { icon: TriangleAlert, className: "bg-amber-50 text-amber-900" },
  none: { icon: CircleMinus, className: "bg-black/5 text-black/60" },
} as const;

const plural = formatCount;

/**
 * Review and Finish (decision 2026-12-22): what still needs an action on top, one row per setup area with a link to its screen,
 * then Finish. A partial failure keeps the saved rows, the draft and setup in progress; success shows only when the backend says so.
 */
export function SetupReviewStep({ wizard }: { wizard: AccountingSetupWizard }) {
  const { status, result, results } = wizard;
  const accounts = useItemCategoryAccountsPreview(wizard.selectedCategoryRoots.filter((node) => results[node.key]?.status !== SetupRowStatus.Saved).map((node) => node.name));
  const blockersRef = useRef<HTMLDivElement>(null);
  // After a successful Finish the guard sends users to the dashboard, which shows the welcome dialog.
  if (!status || result?.complete) return null;

  const missingLabels = wizard.missingDefaultAccounts;
  const groupsReady = !wizard.standardRecordGroupsLoading && !wizard.standardRecordGroupsError;
  const statusOf = (key: string) => (wizard.skipKeys.includes(key) && results[key]?.status === SetupRowStatus.Failed ? SetupRowStatus.Skipped : results[key]?.status);
  const countsOf = (keys: readonly string[]) => ({
    saved: keys.filter((key) => statusOf(key) === SetupRowStatus.Saved).length,
    failed: keys.filter((key) => statusOf(key) === SetupRowStatus.Failed).length,
    skipped: keys.filter((key) => statusOf(key) === SetupRowStatus.Skipped).length,
  });
  const describe = (selected: number, keys: readonly string[], incomplete: number) => {
    const { saved, failed, skipped } = countsOf(keys);
    const pending = Math.max(0, selected - saved - failed - skipped);
    const parts = [saved && `${saved} saved`, pending && `${pending} will be added`, incomplete && `${incomplete} to complete`, skipped && `${skipped} skipped`, failed && `${failed} failed`].filter(Boolean);
    return { text: parts.length > 0 ? parts.join(" · ") : "None added", attention: failed > 0 || incomplete > 0, any: selected > 0 || saved > 0 };
  };

  /** One Review row for one or more record groups; its link opens the first group that needs something. */
  const recordRow = (label: string, groups: readonly StandardRecordGroup[]): SummaryRow => {
    const kinds = groups.map((group) => RecordKindByGroup[group]);
    const ofGroups = wizard.records.filter((item) => kinds.includes(item.kind));
    const incompleteKinds = wizard.incompleteRecords.filter((item) => kinds.includes(item.kind)).map((item) => item.kind);
    const failedKinds = ofGroups.filter((item) => statusOf(item.key) === SetupRowStatus.Failed).map((item) => item.kind);
    const text = describe(
      wizard.selectedRecords.filter((item) => kinds.includes(item.kind)).length,
      ofGroups.map((item) => item.key),
      incompleteKinds.length,
    );
    const own = groups.some(wizard.usesOwnSuggestions);
    return {
      label,
      stepId: groups.find((group) => [...incompleteKinds, ...failedKinds].includes(RecordKindByGroup[group])) ?? groups[0],
      value: !groupsReady || (own && wizard.recommendationsLoading) ? "Loading..." : text.text,
      state: text.attention ? "attention" : text.any ? "done" : "none",
      detail: own && wizard.recommendationsError ? "Suggestions from your chart are not available right now. Open Review to add rows yourself." : undefined,
    };
  };
  const roots = wizard.selectedCategoryRoots;
  const categorySummary = describe(roots.length, roots.map((node) => node.key), Object.keys(wizard.categoryErrors).length);
  const categoryCount = roots.reduce((sum, node) => sum + countCategoryNodes(node), 0);
  const pendingBanks = wizard.bankRows.filter((row) => isSetupBankRowIncluded(row) && !row.saved).length;

  // Accounts Finish creates for the ticked categories; ticking a category approves them (user decision 2026-12-22).
  const newAccountCount = roots
    .filter((node) => results[node.key]?.status !== SetupRowStatus.Saved)
    .reduce((sum, node) => sum + categoryNewAccounts(accounts.previewOf(node.name), wizard.categoryAccounts[node.key]).length, 0);

  // Rows of the uploaded workbook that Finish would leave behind, because banks and parties are saved on their own screens.
  const notImported = (kind: "BANK_ACCOUNTS" | "PARTIES", saved: number) => (wizard.showOwnSteps && saved === 0 ? (wizard.workbookSheet(kind)?.sheet.rows.length ?? 0) : 0);
  const importRow = (label: string, stepId: SetupStepId, saved: number, waiting: number): SummaryRow => ({
    label,
    stepId,
    value: [saved && `${saved} saved`, waiting && `${waiting} not saved yet`].filter(Boolean).join(" · ") || "None added",
    state: waiting > 0 ? "attention" : saved > 0 ? "done" : "none",
    detail: waiting > 0 ? "Finish does not save these. Open Review to save them, or add them later." : undefined,
  });

  const summary: SummaryRow[] = [
    {
      label: "Chart of Accounts",
      stepId: "chart",
      value: `${status.chartAccountCount} accounts saved`,
      state: status.chartAccountCount > 0 ? "done" : "attention",
    },
    {
      label: "Default Accounts",
      stepId: "defaultAccounts",
      value: missingLabels === null ? "Checking..." : missingLabels.length > 0 ? `Required, still missing: ${missingLabels.join(", ")}` : "Required accounts complete",
      state: missingLabels === null ? "none" : missingLabels.length === 0 ? "done" : "attention",
    },
    recordRow("Transaction types", TransactionTypeStepIds),
    importRow("Bank Accounts", "bankAccounts", wizard.importedCounts.banks, pendingBanks || notImported("BANK_ACCOUNTS", wizard.importedCounts.banks)),
    importRow("Parties", "parties", wizard.importedCounts.parties, notImported("PARTIES", wizard.importedCounts.parties)),
    {
      label: "Item Categories",
      stepId: "ITEM_CATEGORIES",
      value: wizard.categorySuggestions.loading ? "Loading..." : categorySummary.text,
      state: categorySummary.attention ? "attention" : roots.length > 0 ? "done" : "none",
      detail:
        roots.length > 0
          ? `${categoryCount} with sub-categories${newAccountCount > 0 ? ` · Finish creates ${plural(newAccountCount, "new account")}` : ""}`
          : undefined,
    },
    recordRow("Discounts", ["DISCOUNTS"]),
  ];
  const failed = Object.entries(results).filter(([, value]) => value.status === SetupRowStatus.Failed);
  const incomplete = wizard.incompleteRecords;
  // Rows the user added or uploaded have no tick box: they are completed or deleted on their screen.
  const canLeaveOut = incomplete.filter((item) => item.source !== "added" && item.source !== "file");
  const suggestionsLoading = wizard.showOwnSteps && (wizard.recommendationsLoading || wizard.categorySuggestions.loading);
  // Not ready yet: Finish stays disabled. A blocker the user can fix keeps Finish clickable, so the click explains it (user decision 2026-12-18).
  const notReady = Boolean(wizard.busy) || missingLabels === null || !groupsReady || suggestionsLoading;
  const categoryErrorCount = Object.keys(wizard.categoryErrors).length;
  const blocker =
    missingLabels && missingLabels.length > 0
      ? `Set the required accounts before Finish: ${missingLabels.join(", ")}.`
      : incomplete.length > 0
        ? `Complete or untick ${plural(incomplete.length, "row")} before Finish.`
        : categoryErrorCount > 0
          ? `Fix ${plural(categoryErrorCount, "item category")} on Item Categories before Finish.`
          : null;
  const onFinish = () => {
    if (!blocker) return void wizard.finish();
    toast.error(blocker);
    blockersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className={AccountingSetupStepCardClassName}>
      <div data-spotlight-id="accounting-setup-step-intro" className="flex flex-wrap items-center gap-2">
        <p className="text-sm text-black/70">
          {blocker || wizard.failedKeys.length > 0 ? "Settle the highlighted items, then finish." : "You are ready to finish. You can also open any area to review it first."}
        </p>
        <SetupHelp title="Review and Finish">
          The chart, Default Accounts, bank accounts and parties are already saved. Finish creates the transaction types, item categories and discounts you kept, each through
          its module. If some rows fail, the saved ones stay saved, setup stays open, and you can fix and retry only the failed rows or skip them.
        </SetupHelp>
      </div>

      {suggestionsLoading && (
        <div className="mt-3">
          <AiSuggestionStatus loading loadingText="AI is still suggesting rows from your chart. Finish opens when it is done." failedText={null} />
        </div>
      )}

      {wizard.standardRecordGroupsError && (
        <div className="mt-3">
          <SetupLoadError error={wizard.standardRecordGroupsError} fallback="Could not load the default records." onRetry={wizard.retryStandardRecordGroups} />
        </div>
      )}

      <div ref={blockersRef} className="scroll-mt-20">
        {incomplete.length > 0 && (
          <div data-spotlight-id="accounting-setup-step-problem" className="mt-4 border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-semibold">{plural(incomplete.length, "row")} to complete or leave out before Finish</p>
              {canLeaveOut.length > 0 && (
                <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => wizard.selectRecords(canLeaveOut.map((item) => item.key), false)}>
                  Leave out {plural(canLeaveOut.length, "incomplete row")}
                </button>
              )}
            </div>
            <ul className="mt-2 grid max-h-48 gap-1 overflow-y-auto">
              {incomplete.map((item) => {
                const group = RecordGroupStepIds.find((id) => RecordKindByGroup[id] === item.kind);
                return (
                  <li key={item.key} className="flex flex-wrap items-center gap-2">
                    <span>
                      {group ? StandardRecordGroupLabels[group] : item.kind}: {item.name.trim() || "Unnamed row"}
                    </span>
                    {group && (
                      <button type="button" className="underline" onClick={() => wizard.goToStepId(group)}>
                        Fix
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {failed.length > 0 && (
          <div data-spotlight-id="accounting-setup-step-problem" className="mt-4 border border-red-300 bg-red-50 p-3 text-sm text-red-900">
            <p className="font-semibold">These rows were not saved. Fix them on their screen and finish again, or skip them; saved rows are kept.</p>
            <ul className="mt-1 grid gap-1">
              {failed.map(([key, value]) => {
                const skipped = wizard.skipKeys.includes(key);
                const group = RecordGroupStepIds.find((id) => RecordKindByGroup[id] === value.kind) ?? (value.kind === "itemCategories" ? "ITEM_CATEGORIES" : null);
                return (
                  <li key={key} className="flex flex-wrap items-center gap-2">
                    <span className={skipped ? "line-through" : undefined}>
                      {value.name}: {value.message}
                    </span>
                    {group && (
                      <button type="button" className="underline" onClick={() => wizard.goToStepId(group)}>
                        Fix
                      </button>
                    )}
                    <button type="button" className="underline" onClick={() => wizard.toggleSkip(key, !skipped)}>
                      {skipped ? "Undo skip" : "Skip"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      <table data-spotlight-id="accounting-setup-step-table" className="mt-4 w-full border-collapse border border-black/10 text-left text-sm">
        <thead className="border-b border-black/15 bg-offwhite">
          <tr>
            <th className="px-3 py-2.5 sm:px-4">Setup area</th>
            <th className="px-3 py-2.5 sm:px-4">Status</th>
            <th className="px-3 py-2.5 text-right sm:px-4">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10">
          {summary.map((item) => {
            const { icon: Icon, className } = StatusPills[item.state];
            return (
              <tr key={item.label}>
                <td className="px-3 py-2.5 font-semibold sm:px-4">{item.label}</td>
                <td className="px-3 py-2.5 sm:px-4">
                  <span className={joinClasses("inline-flex items-center gap-2 px-2 py-1 font-medium", className)}>
                    <Icon aria-hidden className="size-4 shrink-0" />
                    {item.value}
                  </span>
                  {item.detail && <span className="mt-1 block text-xs text-black/60">{item.detail}</span>}
                </td>
                <td className="px-3 py-2.5 text-right sm:px-4">
                  <button type="button" aria-label={`Review ${item.label}`} className="font-medium underline" onClick={() => wizard.goToStepId(item.stepId)}>
                    Review
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <AccountingSetupStepFooter wizard={wizard} onBack={() => wizard.moveBy(-1)}>
        {/* Finish waits for the record lists, so it never closes setup with no groups by accident. */}
        <button type="button" className={moduleHeaderActionClassNames.primary} disabled={notReady} onClick={onFinish}>
          {wizard.busy === "finish" ? "Finishing..." : wizard.failedKeys.length > 0 ? "Retry failed rows and finish" : "Finish setup"}
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}
