"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft, CheckCircle, FileText, Printer, RefreshCw, Save } from "lucide-react";
import {
  PcfRfCountSheetFundTypeLabels,
  PcfRfCountSheetHref,
  PcfRfCountSheetStatusLabels,
  PcfRfCountSheetVoucherLabels,
  PcfRfFundHref,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { formatPcfRfCountTime } from "@gr8books/frontend/products/books/data/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetData";
import { usePcfRfCountSheetCustomizedReport } from "@gr8books/frontend/products/books/hooks/cash-disbursement/pcf-rf-count-sheet/usePcfRfCountSheetCustomizedReport";
import { usePcfRfCountSheetFormPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/pcf-rf-count-sheet/usePcfRfCountSheetFormPage";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionDateInput, TransactionField, TransactionFieldClassName } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { PcfRfCountSheetDenominationTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/entries/PcfRfCountSheetDenominationTable";
import { PcfRfCountSheetOutstandingVouchersTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/entries/PcfRfCountSheetOutstandingVouchersTable";
import { PcfRfCountSheetReportFrame } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/reports/PcfRfCountSheetReportFrame";
import { PcfRfCountSheetSummaryCard } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/action/PcfRfCountSheetSummaryCard";
import { PcfRfCountSheetUnreleasedChecksTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/entries/PcfRfCountSheetUnreleasedChecksTable";

const money = (amount: number, deduction = false) => `${deduction ? "− " : ""}PHP ${formatAmount(amount)}`;

export function PcfRfCountSheetFormPage() {
  const page = usePcfRfCountSheetFormPage();
  const report = usePcfRfCountSheetCustomizedReport(page.printData, page.isPreviewOpen);
  const { values, totals } = page;
  const fundLabel = PcfRfCountSheetFundTypeLabels[values.fundType];
  const voucherLabels = PcfRfCountSheetVoucherLabels[values.fundType];

  if (page.recordError) {
    return <p role="alert" className="rounded-lg border border-coralpink/30 bg-coralpink/5 p-6 text-sm text-coralpink">{page.recordError}</p>;
  }
  if (page.isRecordLoading) return <p className="p-6 text-sm text-darknavy/60">Loading PCF/RF Count Sheet...</p>;
  // A sheet that is no longer editable is redirected to its view page by the hook.
  if (page.isReadOnlyRecord) return <p className="p-6 text-sm text-darknavy/60">Opening the read-only PCF/RF Count Sheet...</p>;

  const fundOptions = page.fundOptions.map((fund) => ({
    value: fund.id,
    name: fund.isActive ? fund.fundName : `${fund.fundName} (inactive)`,
    label: fund.fundCode,
  }));

  const refreshButton = (
    <button
      type="button"
      onClick={page.refreshSources}
      disabled={!page.isLive || page.sources.isFetching}
      className={moduleHeaderActionClassNames.secondary}
      title="Pull the latest unreleased checks and outstanding vouchers. The server pulls them again when you save."
    >
      <RefreshCw className={`h-4 w-4 ${page.sources.isFetching ? "animate-spin" : ""}`} aria-hidden="true" />
      Refresh
    </button>
  );

  return (
    <div className="grid gap-5 pb-16">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={page.isEdit ? `Edit ${fundLabel} Count Sheet | ${values.sheetNo}` : `Add ${fundLabel} Count Sheet`}
        description="Count the fund by denomination and reconcile it with unreleased checks and outstanding vouchers."
        eyebrow={
          <>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            PCF/RF Count Sheet
          </>
        }
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            <button type="button" onClick={page.goBack} className={moduleHeaderActionClassNames.secondary}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
            <button type="button" onClick={page.openPreview} className={moduleHeaderActionClassNames.secondary}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              Preview
            </button>
            <ModuleActionButton
              disabled={page.isSubmitting}
              icon={CheckCircle}
              label="Submit Count Sheet"
              onAction={() => void page.save("FOR_APPROVAL")}
              menuItems={[{ icon: Save, label: "Save Draft", onSelect: () => void page.save("DRAFT") }]}
            />
          </>
        }
      />

      {page.duplicates.length ? (
        <div role="status" className="flex items-start gap-2 rounded-lg border border-citron/60 bg-citron/15 px-4 py-3 text-sm text-darknavy">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            This fund already has a submitted count on this date:{" "}
            {page.duplicates.map((duplicate, index) => (
              <span key={duplicate.id}>
                {index > 0 ? ", " : ""}
                <Link href={`${PcfRfCountSheetHref}/view/${duplicate.id}`} className="font-semibold text-skyblue hover:underline">
                  {duplicate.sheetNo}
                </Link>{" "}
                ({formatPcfRfCountTime(duplicate.countTime)})
              </span>
            ))}
            . You can still submit another count.
          </p>
        </div>
      ) : null}

      <div className="grid min-w-0 gap-3 xl:grid-cols-2">
        <TransactionSection number={1} title="General Information" collapsible className="transaction-form-panel transaction-compact-fields">
          <div className="transaction-form-columns grid min-w-0 content-start gap-2.5">
            <TransactionField compact label="Fund Type" isRequired>
              <input className={TransactionFieldClassName} value={fundLabel} readOnly aria-readonly="true" />
            </TransactionField>
            <TransactionField compact label="Fund" isRequired error={page.errors.fundId ?? page.fundOptionsError ?? undefined}>
              <AppAdvancedDropdown
                value={values.fundId}
                options={fundOptions}
                placeholder={page.isFundOptionsLoading ? "Loading funds..." : `Select ${fundLabel.toLowerCase()} fund`}
                searchPlaceholder="Search fund code or name"
                emptyMessage="No active funds of this type."
                onChange={(value) => page.setFund(String(value ?? ""))}
              />
              {page.hasNoFunds ? (
                <span className="text-xs text-darknavy/60">
                  No active {fundLabel.toLowerCase()} funds.{" "}
                  <Link href={PcfRfFundHref} className="font-semibold text-skyblue hover:underline">
                    Add one in PCF/RF Fund Maintenance
                  </Link>
                  .
                </span>
              ) : null}
            </TransactionField>
            <TransactionField compact label="Fund Code">
              <input className={TransactionFieldClassName} value={values.fundCode} readOnly aria-readonly="true" />
            </TransactionField>
            <TransactionField compact label="Custodian" isRequired error={page.errors.custodianPartyId}>
              <AppAdvancedDropdown
                value={values.custodianPartyId}
                options={page.custodianOptions}
                placeholder={page.isCustodianOptionsLoading ? "Loading employees..." : "Select custodian"}
                searchPlaceholder="Search employee"
                emptyMessage="No employees found."
                onChange={(value) => page.setCustodian(String(value ?? ""))}
              />
              {page.hasNoLinkedCustodian && !values.custodianPartyId ? (
                <span className="text-xs text-darknavy/60">Your user is not linked to an employee party. Select the custodian.</span>
              ) : null}
            </TransactionField>
            <TransactionField compact label="Location">
              <input className={TransactionFieldClassName} value={values.location} onChange={(event) => page.setField("location", event.target.value)} />
            </TransactionField>
            <TransactionField compact label="Counted By">
              <input className={TransactionFieldClassName} value={values.countedBy} onChange={(event) => page.setField("countedBy", event.target.value)} />
            </TransactionField>
          </div>
        </TransactionSection>
        <TransactionSection number={2} title="Count Information" collapsible className="transaction-form-panel transaction-compact-fields">
          <div className="transaction-form-columns grid min-w-0 content-start gap-2.5">
            <TransactionField compact label="Sheet No.">
              <input
                className={TransactionFieldClassName}
                value={values.sheetNo}
                readOnly={!page.isManualNumbering}
                onChange={(event) => page.setField("sheetNo", event.target.value)}
              />
            </TransactionField>
            <TransactionField compact controlId="pcf-rf-count-sheet-date" label="Count Date" isRequired error={page.errors.countDate}>
              <TransactionDateInput
                id="pcf-rf-count-sheet-date"
                label="Count Date"
                value={values.countDate}
                onChange={(value) => page.setField("countDate", value)}
                className={TransactionFieldClassName}
              />
            </TransactionField>
            <TransactionField compact controlId="pcf-rf-count-sheet-time" label="Count Time" isRequired error={page.errors.countTime}>
              <input
                id="pcf-rf-count-sheet-time"
                type="time"
                className={TransactionFieldClassName}
                value={values.countTime}
                onChange={(event) => page.setField("countTime", event.target.value)}
              />
            </TransactionField>
            <TransactionField compact label="Status">
              <input className={TransactionFieldClassName} value={PcfRfCountSheetStatusLabels[values.status]} readOnly />
            </TransactionField>
          </div>
        </TransactionSection>
      </div>

      <TransactionSection number={3} title="Denomination Entry" collapsible flush className="min-w-0">
        {page.isDenominationFallback ? (
          <p role="status" className="border-b border-darknavy/10 bg-citron/10 px-3 py-2 text-xs text-darknavy">
            The denomination list could not be loaded; the standard PHP denominations are shown.
          </p>
        ) : null}
        <PcfRfCountSheetDenominationTable denominations={values.denominations} totalCashOnHand={totals.totalCashOnHand} onQuantityChange={page.setQuantity} />
      </TransactionSection>

      <TransactionSection number={4} title="Unreleased Checks" collapsible flush className="min-w-0" actions={refreshButton}>
        <PcfRfCountSheetUnreleasedChecksTable
          checks={page.checks}
          total={totals.totalUnreleasedChecks}
          error={page.sources.checksError}
          isLoading={page.sources.isFetching}
          emptyText={values.custodianPartyId ? undefined : "Select the custodian to pull unreleased checks."}
        />
      </TransactionSection>

      <TransactionSection number={5} title={voucherLabels.section} collapsible flush className="min-w-0">
        <PcfRfCountSheetOutstandingVouchersTable
          fundType={values.fundType}
          vouchers={page.vouchers}
          total={totals.totalOutstandingPcvs}
          error={page.sources.vouchersError}
          isLoading={page.sources.isFetching}
        />
      </TransactionSection>

      <TransactionTotalsSummary
        number={6}
        title="PCF/RF Count Sheet Totals"
        rows={[
          { label: "Cash on Hand", value: money(totals.totalCashOnHand) },
          { label: "Unreleased Checks", value: money(totals.totalUnreleasedChecks) },
          { label: "Outstanding Vouchers", value: money(totals.totalOutstandingPcvs, true) },
        ]}
        totalLabel={voucherLabels.actual}
        totalValue={money(totals.actualPettyCashOnHand)}
        className="[&_dd]:text-black [&_dt]:text-black [&_h2]:text-black"
      />

      <TransactionSection number={7} title="Reconciliation & Remarks" collapsible flush>
        <PcfRfCountSheetSummaryCard
          fundType={values.fundType}
          totalCashOnHand={totals.totalCashOnHand}
          totalUnreleasedChecks={totals.totalUnreleasedChecks}
          totalCashAndChecks={totals.totalCashAndChecks}
          totalOutstandingPcvs={totals.totalOutstandingPcvs}
          actualPettyCashOnHand={totals.actualPettyCashOnHand}
          authorizedFundAmount={values.authorizedFundAmount}
          overShortAmount={totals.overShortAmount}
          remarks={values.remarks}
          onRemarksChange={(remarks) => page.setField("remarks", remarks)}
        />
      </TransactionSection>

      <TransactionSection number={8} title="Approval & Audit" collapsible flush>
        <ModuleApprovalAuditPanel compact layout="three-column" moduleName="PCF/RF Count Sheet" recordId={values.id} isUnsaved={!values.id} showApprovalDetails={false} />
      </TransactionSection>

      <AppDialog
        isOpen={page.isDuplicateConfirmOpen}
        title="Submit another count for this fund?"
        description={`${values.fundCode || "This fund"} already has ${page.duplicates.length === 1 ? "a submitted count" : `${page.duplicates.length} submitted counts`} on this date (${page.duplicates
          .map((duplicate) => duplicate.sheetNo)
          .join(", ")}). Submit this count as well?`}
        confirmLabel="Submit Count Sheet"
        tone="default"
        isPending={page.isSubmitting}
        onCancel={page.cancelDuplicateSubmit}
        onConfirm={page.confirmDuplicateSubmit}
      />

      {page.isPreviewOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Print preview: ${fundLabel} Count Sheet`}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-black/60 p-4 print:static print:inset-auto print:bg-white print:p-0"
        >
          <div className="flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-darknavy/15 bg-white shadow-2xl print:max-h-none print:max-w-none print:border-none print:shadow-none">
            <div className="flex items-center justify-between border-b border-darknavy/10 bg-offwhite px-6 py-3 print:hidden">
              <span className="text-sm font-bold text-darknavy">Print Preview: {fundLabel} Count Sheet</span>
              <div className="flex items-center gap-2">
                <button type="button" disabled={!report.isReady} onClick={() => void report.openPdf()} className={moduleHeaderActionClassNames.primary}>
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  Print
                </button>
                <button type="button" onClick={page.closePreview} className={moduleHeaderActionClassNames.secondary}>
                  Close
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto">
              <PcfRfCountSheetReportFrame html={report.html} isReady={report.isReady} title={`Print preview: ${fundLabel} Count Sheet`} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
