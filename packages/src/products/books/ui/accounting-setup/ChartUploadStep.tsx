import { ExcelWorkbookAcceptedFileExtensions } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { useState } from "react";
import { Upload } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { AccountingSetupStepCardClassName } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { AccountLevelLabels, AccountLevels } from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import { downloadChartAccountImportTemplate } from "@gr8books/frontend/products/books/data/accounting-setup/ChartAccountImportData";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";
import { ChartGroupOptionsPanel } from "@gr8books/frontend/products/books/ui/accounting-setup/ChartGroupOptionsPanel";
import { ChartPreviewTable } from "@gr8books/frontend/products/books/ui/accounting-setup/ChartPreviewTable";
import { WorkbookMappingPanel } from "@gr8books/frontend/products/books/ui/accounting-setup/WorkbookMappingPanel";
import { ChartOfAccountsSettingsPanel } from "@gr8books/frontend/products/books/ui/system-administration/module-settings/ChartOfAccountsSettingsPanel";

export function ChartUploadStep({ wizard }: { wizard: AccountingSetupWizard }) {
  const [dragging, setDragging] = useState(false);
  const [showFormat, setShowFormat] = useState(false);
  const formatIssues = wizard.codeFormatFailureCount;
  const reading = wizard.busy === "workbook";
  const settling = reading || wizard.busy === "preview";
  const formatIssue = formatIssues > 0 && !settling;
  const patternText = AccountLevels.flatMap((level) => {
    const masks = wizard.codePatterns?.[level] ?? [];
    return masks.length > 0 ? [`${AccountLevelLabels[level]} ${masks.join(" or ")}`] : [];
  }).join(" · ");
  const changeFormat = () => {
    setShowFormat(true);
    wizard.stopKeepingOwnCodes();
  };
  const pick = (file: File | undefined) => {
    if (file && !wizard.busy) void wizard.uploadWorkbook(file);
  };

  return (
    <div className={AccountingSetupStepCardClassName}>
      <h2 data-spotlight-id="accounting-setup-step-intro" className="text-lg font-semibold">Upload and review your Chart of Accounts</h2>
      <p className="mt-1 text-sm text-darknavy/70">
        Upload any Excel workbook, such as an export from your old system. AI finds your chart, bank accounts and parties and maps the columns. Review
        the chart below; nothing is saved until you choose Save chart.
      </p>

      <label
        data-spotlight-id="accounting-setup-step-actions"
        className={`mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center transition ${
          dragging ? "border-darknavy bg-darknavy/5" : "border-darknavy/20 hover:border-darknavy/40"
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          pick(event.dataTransfer.files[0]);
        }}
      >
        <Upload aria-hidden className="size-6 text-darknavy/60" />
        <span className="font-semibold">{reading ? "Reading your workbook..." : wizard.workbook ? `Replace ${wizard.workbook.fileName}` : "Drop your .xlsx file here, or choose a file"}</span>
        <span className="text-xs text-darknavy/60">Every sheet is read. Only column names and a few sample rows are sent to AI.</span>
        <input
          type="file"
          accept={ExcelWorkbookAcceptedFileExtensions}
          className="sr-only"
          disabled={Boolean(wizard.busy)}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            pick(file);
          }}
        />
      </label>
      <p className="mt-2 text-xs text-darknavy/60">
        No file yet?{" "}
        <button type="button" className="underline" onClick={() => void downloadChartAccountImportTemplate()}>
          Download the template
        </button>
      </p>

      {wizard.draftWithoutWorkbook && !wizard.workbook && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Your draft kept the chart preview below, but the workbook was too large to keep. Upload it again to change sheet mappings or import bank
          accounts and parties from it.
        </p>
      )}

      {formatIssue ? (
        <div data-spotlight-id="accounting-setup-code-format" className="mt-4 flex flex-wrap items-center gap-3 border border-amber-300 bg-amber-50 p-3">
          <p className="min-w-0 flex-1 text-sm text-amber-900">
            <span className="font-semibold">
              {`${formatIssues === 1 ? "1 account code does" : `${formatIssues} account codes do`} not fit this company's code format.`}
            </span>{" "}
            Keep the codes from your file, or change the format below. Your edits in the preview are kept.
          </p>
          <button type="button" className={moduleHeaderActionClassNames.primary} disabled={Boolean(wizard.busy)} onClick={() => void wizard.keepOwnCodes()}>
            {wizard.busy === "codes" ? "Saving..." : "Keep my own codes"}
          </button>
          {!showFormat && (
            <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={changeFormat}>
              Change the format
            </button>
          )}
        </div>
      ) : (
        patternText &&
        !settling &&
        wizard.chartRows.length > 0 && (
          <div data-spotlight-id="accounting-setup-code-format" className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-darknavy/15 bg-offwhite p-3">
            <p className="min-w-0 flex-1 text-sm">
              <span className="font-semibold">Your own account codes are kept.</span>{" "}
              {`Pattern ${wizard.codePatternSource === "SHAPES" ? "read from your codes" : "found by AI"}: ${patternText} (9 = digit, A = letter). New accounts follow it.`}
            </p>
            {!showFormat && (
              <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={changeFormat}>
                Change the format
              </button>
            )}
          </div>
        )
      )}
      {showFormat && (
        <div className="mt-4 grid gap-2 border border-amber-300 bg-amber-50 p-3">
          <p className="text-sm text-amber-900">After you save a new format, choose Save chart: it checks every code again and keeps your edits in the preview.</p>
          <ChartOfAccountsSettingsPanel />
        </div>
      )}
      {!settling && !formatIssue && !patternText && !showFormat && wizard.chartRows.length > 0 && (
        <p className="mt-2 text-xs text-darknavy/60">
          <button type="button" className="underline" onClick={changeFormat}>
            Change the code format
          </button>{" "}
          if your codes follow another layout.
        </p>
      )}

      <WorkbookMappingPanel wizard={wizard} />
      {wizard.mappingSuggestions.map((suggestion) => (
        <div key={suggestion.field} data-spotlight-id="accounting-setup-column-suggestion" className="mt-3 flex flex-wrap items-center gap-2 border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <span>{suggestion.message}</span>
          <button
            type="button"
            className="ml-auto rounded border border-amber-700/40 bg-white px-2 py-1 font-semibold"
            disabled={Boolean(wizard.busy)}
            onClick={() => void wizard.applyMappingSuggestion(suggestion)}
          >
            Use column
          </button>
        </div>
      ))}
      <ChartGroupOptionsPanel wizard={wizard} />
      <ChartPreviewTable wizard={wizard} />

      <AccountingSetupStepFooter wizard={wizard} onBack={wizard.backToChartChoice}>
        <button type="button" className={moduleHeaderActionClassNames.primary} disabled={Boolean(wizard.busy) || wizard.chartRows.length === 0} onClick={() => void wizard.saveChart()}>
          {wizard.busy === "chart" ? "Saving..." : `Save chart (${wizard.chartRows.length} accounts)`}
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}
