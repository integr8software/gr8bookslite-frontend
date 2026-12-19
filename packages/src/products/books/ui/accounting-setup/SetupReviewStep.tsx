import { isSetupBankRowIncluded } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupTreeData";
import { CheckCircle2, CircleAlert, CircleMinus } from "lucide-react";
import { useRef } from "react";
import toast from "react-hot-toast";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { formatCount, joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import {
  AccountingSetupCardClassName,
  RecordGroupStepIds,
  RecordKindByGroup,
  SetupSteps,
  StandardRecordGroupLabels,
  SetupRowStatus,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { categoryNewAccounts, countCategoryNodes } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupTreeData";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { useItemCategoryAccountsPreview } from "@gr8books/frontend/products/books/hooks/accounting-setup/useItemCategoryAccountsPreview";
import type { SetupStepId } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";
import { SetupHelp } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupHelp";

type SummaryRow = { stepId: SetupStepId; value: string; state: "done" | "attention" | "none"; detail?: string };

const plural = formatCount;

/**
 * Review and Finish (decision 2026-12-15): one row per step with its counts and a link back, the rows that are incomplete or failed,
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
    const parts = [saved && `${saved} saved`, pending && `${pending} pending`, incomplete && `${incomplete} incomplete`, skipped && `${skipped} skipped`, failed && `${failed} failed`].filter(Boolean);
    return { text: parts.length > 0 ? parts.join(" · ") : "None will be added", attention: failed > 0 || incomplete > 0, any: selected > 0 || saved > 0 };
  };

  const recordRows: SummaryRow[] = RecordGroupStepIds.map((group) => {
    const kind = RecordKindByGroup[group];
    const selected = wizard.selectedRecords.filter((item) => item.kind === kind);
    const incomplete = wizard.incompleteRecords.filter((item) => item.kind === kind).length;
    const summary = describe(
      selected.length,
      wizard.records.filter((item) => item.kind === kind).map((item) => item.key),
      incomplete,
    );
    const loading = !wizard.usesOwnSuggestions(group) && !groupsReady;
    return { stepId: group, value: loading ? "Loading..." : summary.text, state: summary.attention ? "attention" : summary.any ? "done" : "none" };
  });
  const roots = wizard.selectedCategoryRoots;
  const categorySummary = describe(roots.length, roots.map((node) => node.key), Object.keys(wizard.categoryErrors).length);
  const categoryCount = roots.reduce((sum, node) => sum + countCategoryNodes(node), 0);
  const pendingBanks = wizard.bankRows.filter((row) => isSetupBankRowIncluded(row) && !row.saved).length;

  const summary: SummaryRow[] = [
    {
      stepId: "chart",
      value: `${status.chartAccountCount} accounts, already saved`,
      state: status.chartAccountCount > 0 ? "done" : "attention",
    },
    {
      stepId: "defaultAccounts",
      value: missingLabels === null ? "Checking..." : missingLabels.length > 0 ? `Required, still missing: ${missingLabels.join(", ")}` : "All required accounts set and saved",
      state: missingLabels !== null && missingLabels.length === 0 ? "done" : "attention",
    },
    ...recordRows.slice(0, 5),
    {
      stepId: "bankAccounts",
      value: `${wizard.importedCounts.banks} saved${pendingBanks > 0 ? ` · ${pendingBanks} listed, not saved yet` : ""}`,
      state: wizard.importedCounts.banks > 0 ? "done" : "none",
      detail: pendingBanks > 0 ? "Banks are saved on their own step, not by Finish." : undefined,
    },
    { stepId: "parties", value: `${wizard.importedCounts.parties} saved`, state: wizard.importedCounts.parties > 0 ? "done" : "none" },
    {
      stepId: "ITEM_CATEGORIES",
      value: roots.length > 0 ? `${plural(roots.length, "top-level category")} (${categoryCount} in all) · ${categorySummary.text}` : "None will be added",
      state: categorySummary.attention ? "attention" : roots.length > 0 ? "done" : "none",
    },
    ...recordRows.slice(5),
  ];
  const labelOf = (id: SetupStepId) => SetupSteps.find((step) => step.id === id)?.label ?? id;
  const failed = Object.entries(results).filter(([, value]) => value.status === SetupRowStatus.Failed);
  // A category whose new accounts are not approved would fail at Finish, so it is asked for here first.
  const newAccountsOf = (key: string, name: string) => categoryNewAccounts(accounts.previewOf(name), wizard.categoryAccounts[key]);
  const unapprovedCategories = roots.filter(
    (node) => results[node.key]?.status !== SetupRowStatus.Saved && !wizard.approvedCategoryKeys.includes(node.key) && newAccountsOf(node.key, node.name).length > 0,
  );
  const newCategoryAccounts = unapprovedCategories.flatMap((node) => newAccountsOf(node.key, node.name));
  const incomplete = wizard.incompleteRecords;
  // Not ready yet: Finish stays disabled. A blocker the user can fix keeps Finish clickable, so the click explains it (user decision 2026-12-18).
  const notReady = Boolean(wizard.busy) || missingLabels === null || !groupsReady || accounts.loading;
  const categoryErrorCount = Object.keys(wizard.categoryErrors).length;
  const blocker =
    missingLabels && missingLabels.length > 0
      ? `Set the required accounts before Finish: ${missingLabels.join(", ")}.`
      : incomplete.length > 0
        ? `Complete or untick ${plural(incomplete.length, "row")} before Finish.`
        : categoryErrorCount > 0
          ? `Fix ${plural(categoryErrorCount, "item category")} on Item Categories before Finish.`
          : unapprovedCategories.length > 0
            ? `Approve the ${plural(newCategoryAccounts.length, "new account")} for ${plural(unapprovedCategories.length, "item category")}, or choose existing accounts on Item Categories, before Finish.`
            : null;
  const onFinish = () => {
    if (!blocker) return void wizard.finish();
    toast.error(blocker);
    blockersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className={AccountingSetupCardClassName}>
      <div data-spotlight-id="accounting-setup-step-intro" className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-semibold">Review and Finish</h2>
        <SetupHelp title="Review and Finish">
          The chart, Default Accounts, bank accounts and parties are already saved. Finish creates the rows you kept in the other steps, each through
          its module. If some rows fail, the saved ones stay saved, setup stays open, and you can fix and retry only the failed rows or skip them.
        </SetupHelp>
      </div>

      {wizard.standardRecordGroupsError && (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-red-700">
          {getApiErrorMessage(wizard.standardRecordGroupsError, "Could not load the default records.")}
          <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={wizard.retryStandardRecordGroups}>
            Try again
          </button>
        </div>
      )}

      <div ref={blockersRef} className="scroll-mt-20">
        {incomplete.length > 0 && (
          <div className="mt-4 border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <p className="font-semibold">Complete or untick these rows before Finish:</p>
            <ul className="mt-1 grid gap-1">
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

        {unapprovedCategories.length > 0 && (
          <div className="mt-4 grid gap-2 border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <p>
              <span className="font-semibold">Finish will create {plural(newCategoryAccounts.length, "new account")}</span> for{" "}
              {plural(unapprovedCategories.length, "item category")}, for example {newCategoryAccounts.slice(0, 3).join(", ")}. No account is
              created without your approval: approve them here, or choose existing accounts on Item Categories.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className={moduleHeaderActionClassNames.secondary}
                onClick={() => {
                  wizard.approveCategoryAccounts(unapprovedCategories.map((node) => node.key), true);
                  toast.success(`${plural(newCategoryAccounts.length, "new account")} approved. Finish will create them.`);
                }}
              >
                Approve all new accounts
              </button>
              <button type="button" className="underline" onClick={() => wizard.goToStepId("ITEM_CATEGORIES")}>
                Choose accounts on Item Categories
              </button>
            </div>
          </div>
        )}

        {failed.length > 0 && (
          <div className="mt-4 border border-red-300 bg-red-50 p-3 text-sm text-red-900">
            <p className="font-semibold">These rows were not saved. Fix them on their step and finish again, or skip them; saved rows are kept.</p>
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

      <table data-spotlight-id="accounting-setup-step-table" className="mt-4 w-full table-fixed border-collapse text-left text-sm">
        <colgroup>
          <col style={{ width: "2.5rem" }} />
          <col style={{ width: "28%" }} />
          <col />
          <col style={{ width: "7rem" }} />
        </colgroup>
        <thead className="border-b border-black/15 text-xs uppercase tracking-wide text-black/60">
          <tr>
            <th className="px-2 py-2">
              <span className="sr-only">State</span>
            </th>
            <th className="px-2 py-2">Step</th>
            <th className="px-2 py-2">Rows</th>
            <th className="px-2 py-2">
              <span className="sr-only">Review</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10">
          {summary.map((item) => (
            <tr key={item.stepId}>
              <td className="px-2 py-2.5">
                {item.state === "done" ? (
                  <CheckCircle2 aria-label="Done" className="size-5 text-emerald-600" />
                ) : item.state === "attention" ? (
                  <CircleAlert aria-label="Needs attention" className="size-5 text-red-600" />
                ) : (
                  <CircleMinus aria-label="Nothing added" className="size-5 text-black/30" />
                )}
              </td>
              <td className="px-2 py-2.5 font-semibold">{labelOf(item.stepId)}</td>
              <td className={joinClasses("px-2 py-2.5", item.state === "attention" ? "text-red-700" : "text-black/70")}>
                {item.value}
                {item.detail && <span className="block text-xs text-black/50">{item.detail}</span>}
              </td>
              <td className="px-2 py-2.5 text-right">
                <button type="button" className="text-sm font-medium underline" onClick={() => wizard.goToStepId(item.stepId)}>
                  Review
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <AccountingSetupStepFooter onBack={() => wizard.moveBy(-1)}>
        {/* Finish waits for the record lists, so it never closes setup with no groups by accident. */}
        <button type="button" className={moduleHeaderActionClassNames.primary} disabled={notReady} onClick={onFinish}>
          {wizard.busy === "finish" ? "Finishing..." : wizard.failedKeys.length > 0 ? "Retry failed rows and finish" : "Finish setup"}
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}
