import { useState } from "react";
import { Upload } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { AccountingSetupCardClassName } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { downloadChartAccountImportTemplate } from "@gr8books/frontend/products/books/data/accounting-setup/ChartAccountImportData";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";
import { ChartGroupOptionsPanel } from "@gr8books/frontend/products/books/ui/accounting-setup/ChartGroupOptionsPanel";
import { ChartPreviewTable } from "@gr8books/frontend/products/books/ui/accounting-setup/ChartPreviewTable";
import { WorkbookMappingPanel } from "@gr8books/frontend/products/books/ui/accounting-setup/WorkbookMappingPanel";

export function ChartUploadStep({ wizard }: { wizard: AccountingSetupWizard }) {
  const [dragging, setDragging] = useState(false);
  const reading = wizard.busy === "workbook";
  const pick = (file: File | undefined) => {
    if (file && !wizard.busy) void wizard.uploadWorkbook(file);
  };

  return (
    <div className={AccountingSetupCardClassName}>
      <h2 className="text-lg font-semibold">Upload and review your Chart of Accounts</h2>
      <p className="mt-1 text-sm text-darknavy/70">
        Upload any Excel workbook, such as an export from your old system. AI finds your chart, bank accounts and parties and maps the columns. Review
        the chart below; nothing is saved until you choose Save chart.
      </p>

      <label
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
          accept=".xlsx"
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

      <WorkbookMappingPanel wizard={wizard} />
      <ChartGroupOptionsPanel wizard={wizard} />
      <ChartPreviewTable wizard={wizard} />

      <AccountingSetupStepFooter onBack={wizard.backToChartChoice}>
        <button type="button" className={moduleHeaderActionClassNames.primary} disabled={Boolean(wizard.busy) || wizard.chartRows.length === 0} onClick={() => void wizard.saveChart()}>
          {wizard.busy === "chart" ? "Saving..." : `Save chart (${wizard.chartRows.length} accounts)`}
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}
