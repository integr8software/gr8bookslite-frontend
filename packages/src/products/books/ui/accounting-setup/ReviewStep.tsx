import Link from "next/link";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
  AccountingSetupCardClassName,
  OwnChartStep,
  SetupRecordKinds,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";

export function ReviewStep({ wizard }: { wizard: AccountingSetupWizard }) {
  const { status, result } = wizard;
  if (!status) return null;

  if (result) {
    return (
      <div className={AccountingSetupCardClassName}>
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <CheckCircle2 aria-hidden className="size-5 text-emerald-600" /> {result.message}
        </h2>
        <p className="mt-2 text-sm">{result.createdCount} record(s) created.</p>
        {result.recordFailures.length > 0 && (
          <ul className="mt-2 list-disc pl-5 text-sm text-red-700">
            {result.recordFailures.map((failure) => (
              <li key={failure.name}>
                {failure.name}: {failure.message}
              </li>
            ))}
          </ul>
        )}
        <Link className={`${moduleHeaderActionClassNames.primary} mt-4`} href="/books/dashboard">
          Go to Dashboard
        </Link>
      </div>
    );
  }

  const missing = status.missingRoles.length > 0;
  const summary = [
    { label: "Chart of Accounts", value: `${status.chartAccountCount} accounts saved`, done: status.chartAccountCount > 0 },
    { label: "Default Accounts", value: missing ? `Still required: ${status.missingRoles.join(", ")}` : "All required accounts set", done: !missing },
    ...SetupRecordKinds.map(({ kind, title }) => ({
      label: title,
      value: `${wizard.selectedRecords.filter((item) => item.kind === kind).length} to create when you finish`,
      done: true,
    })),
    { label: "Bank Accounts", value: `${wizard.importedCounts.banks} saved`, done: true },
    { label: "Parties", value: `${wizard.importedCounts.parties} saved`, done: true },
  ];

  return (
    <div className={AccountingSetupCardClassName}>
      <h2 className="text-lg font-semibold">Review and finish</h2>
      <p className="mt-1 text-sm text-darknavy/70">Finish creates the selected records. Everything can be changed later in its own module.</p>
      <ul className="mt-4 divide-y divide-darknavy/10 rounded-md border border-darknavy/15">
        {summary.map((item) => (
          <li key={item.label} className="flex items-start gap-3 px-3 py-2 text-sm">
            {item.done ? <CheckCircle2 aria-hidden className="mt-0.5 size-4 text-emerald-600" /> : <CircleAlert aria-hidden className="mt-0.5 size-4 text-red-600" />}
            <span className="w-64 shrink-0 font-semibold">{item.label}</span>
            <span className={item.done ? "" : "text-red-700"}>{item.value}</span>
          </li>
        ))}
      </ul>
      <AccountingSetupStepFooter onBack={() => wizard.setStep(OwnChartStep.parties)}>
        <button type="button" className={moduleHeaderActionClassNames.primary} disabled={Boolean(wizard.busy) || missing} onClick={() => void wizard.finish()}>
          {wizard.busy === "finish" ? "Finishing..." : "Finish setup"}
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}
