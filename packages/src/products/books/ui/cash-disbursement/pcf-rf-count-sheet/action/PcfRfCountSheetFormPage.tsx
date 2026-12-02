"use client";

import { useApprovalSubmissionMessage } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import { PcfRfCountSheetModuleCode } from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, FileText, RefreshCw } from "lucide-react";
import {
  PcfRfCountSheetFormStatusLabels,
  PcfRfCountPurposeOptions,
  PcfRfCountSheetFundTypeLabels,
  PcfRfCountSheetHref,
  PcfRfCountSheetVoucherLabels,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { formatPcfRfCountTime } from "@gr8books/frontend/products/books/data/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetData";
import { usePcfRfCountSheetCustomizedReport } from "@gr8books/frontend/products/books/hooks/cash-disbursement/pcf-rf-count-sheet/usePcfRfCountSheetCustomizedReport";
import { usePcfRfCountSheetFormPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/pcf-rf-count-sheet/usePcfRfCountSheetFormPage";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionDateInput, TransactionField, TransactionFieldClassName } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { FundVoucherFields } from "@gr8books/frontend/products/books/ui/financial-maintenance/fund-maintenance/FundVoucherFields";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ReportPreviewAction, ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import type { PcfRfCountPurpose, PcfRfCountSheetFundType } from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { PcfRfCountSheetFileAttachmentFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/action/PcfRfCountSheetFileAttachmentFields";
import { PcfRfCountSheetDenominationTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/entries/PcfRfCountSheetDenominationTable";
import { PcfRfCountSheetOutstandingVouchersTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/entries/PcfRfCountSheetOutstandingVouchersTable";
import { PcfRfCountSheetReportFrame } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/reports/PcfRfCountSheetReportFrame";
import { useFundOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundOptions";
import { PcfRfCountSheetSummaryCard } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/action/PcfRfCountSheetSummaryCard";
import { PcfRfCountSheetUnreleasedChecksTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/entries/PcfRfCountSheetUnreleasedChecksTable";

const FundTypeOptions = (Object.keys(PcfRfCountSheetFundTypeLabels) as PcfRfCountSheetFundType[]).map((fundType) => ({
  value: fundType,
  name: PcfRfCountSheetFundTypeLabels[fundType],
  label: "",
}));

export function PcfRfCountSheetFormPage() {
  const page = usePcfRfCountSheetFormPage();
  const submitMessage = useApprovalSubmissionMessage({
    moduleCode: PcfRfCountSheetModuleCode,
    amount: page.authorizedFundAmount,
    enabled: page.isSubmitConfirmOpen,
    documentLabel: "count sheet",
    completedVerb: "approve",
  });
  const report = usePcfRfCountSheetCustomizedReport(page.printData, page.isPreviewOpen);
  const { values, totals } = page;
  // Same statuses as the fund picker below, so the selected fund is in the cached list.
  const { funds: countableFunds } = useFundOptions({ classification: values.fundType, statuses: ["ACTIVE", "SUSPENDED", "FOR_CLOSURE"] }, Boolean(values.fundId));
  const accountingMethod = countableFunds.find((fund) => fund.id === values.fundId)?.accountingMethod ?? null;
  const fundLabel = PcfRfCountSheetFundTypeLabels[values.fundType];
  const voucherLabels = PcfRfCountSheetVoucherLabels[values.fundType];

  if (page.recordError) {
    return <p role="alert" className="rounded-lg border border-coralpink/30 bg-coralpink/5 p-6 text-sm text-coralpink">{page.recordError}</p>;
  }
  if (page.isRecordLoading) return <p className="p-6 text-sm text-darknavy/60">Loading PCF/RF Count Sheet...</p>;
  // A sheet that is no longer editable is redirected to its view page by the hook.
  if (page.isReadOnlyRecord) return <p className="p-6 text-sm text-darknavy/60">Opening the read-only PCF/RF Count Sheet...</p>;

  const refreshButton = (
    <button
      type="button"
      onClick={page.refreshSources}
      disabled={!page.isLive || page.sources.isFetching}
      className={moduleHeaderActionClassNames.secondary}
      title="Pull the fund's checks and outstanding vouchers at the count time. The server pulls them again when you save."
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
        title={
          page.isEdit ? (
            <span className="inline-flex flex-wrap items-center gap-2">
              <span>
                Edit {fundLabel} Count Sheet | {values.sheetNo}
              </span>
              <ModuleStatusBadge status={PcfRfCountSheetFormStatusLabels[values.status]} />
            </span>
          ) : (
            `Add ${fundLabel} Count Sheet`
          )
        }
        description="Count the fund by denomination and reconcile it with unreleased checks and outstanding vouchers."
        eyebrow={
          <>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement document
          </>
        }
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            <button type="button" onClick={page.goBack} className={moduleHeaderActionClassNames.secondary}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
            <ReportPreviewAction onPreview={page.openPreview} />
            <ModuleActionButton
              disabled={page.isSubmitting}
              label="Save"
              onAction={() => void page.save("FOR_APPROVAL")}
              menuItems={[{ label: "Save As Draft", onSelect: () => void page.save("DRAFT") }]}
            />
          </>
        }
      />

      {page.duplicates.length ? (
        <div role="status" className="flex items-start gap-2 rounded-lg border border-citron/60 bg-citron/15 px-4 py-3 text-sm text-darknavy">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            This fund already has a submitted {fundLabel.toLowerCase()} count on this date:{" "}
            {page.duplicates.map((duplicate, index) => (
              <span key={duplicate.id}>
                {index > 0 ? ", " : ""}
                <Link href={`${PcfRfCountSheetHref}/view/${duplicate.id}`} className="font-semibold text-skyblue hover:underline">
                  {duplicate.sheetNo}
                </Link>{" "}
                ({formatPcfRfCountTime(duplicate.countTime)})
              </span>
            ))}
            . You can still save another count.
          </p>
        </div>
      ) : null}

      <div className="grid min-w-0 gap-3 xl:grid-cols-2">
        <TransactionSection number={1} title="General Information" collapsible className="transaction-form-panel transaction-compact-fields">
          {/* One field per row, like the other forms' General Information. */}
          <div className="grid min-w-0 content-start gap-2.5">
            <TransactionField compact label="Fund Type" isRequired error={page.errors.fundType}>
              {page.canChangeFundType ? (
                <AppAdvancedDropdown
                  value={values.fundType}
                  options={FundTypeOptions}
                  isSearchable={false}
                  onChange={(value) => page.setFundType(String(value) as PcfRfCountSheetFundType)}
                />
              ) : (
                <input className={TransactionFieldClassName} value={fundLabel} readOnly aria-readonly="true" />
              )}
            </TransactionField>
            {/* The fund gives the custodian and responsibility center (decision 2026-11-28). A suspended fund can still be counted. */}
            <FundVoucherFields
              classification={values.fundType}
              fundId={values.fundId}
              fundCode={values.fundCode}
              fundName={values.fundName}
              custodianName={values.custodianNameSnapshot}
              currency="PHP"
              isReadonly={false}
              error={page.errors.fundId}
              showBalance={false}
              statuses={["ACTIVE", "SUSPENDED", "FOR_CLOSURE"]}
              onSelect={page.setFund}
            />
            <TransactionField compact label="Count Purpose" isRequired>
              <AppAdvancedDropdown
                value={values.countPurpose}
                options={[...PcfRfCountPurposeOptions]}
                isSearchable={false}
                isClearable={false}
                onChange={(value) => page.setField("countPurpose", (String(value || "REGULAR")) as PcfRfCountPurpose)}
              />
            </TransactionField>
            {values.countPurpose === "TURNOVER" && (
              <TransactionField compact label="Incoming Custodian" isRequired error={page.errors.incomingCustodianPartyId}>
                <AppAdvancedDropdown
                  value={values.incomingCustodianPartyId}
                  options={page.incomingCustodianOptions}
                  onChange={(value) => page.setIncomingCustodian(String(value ?? ""))}
                />
              </TransactionField>
            )}
            <TransactionField compact label="Responsibility Center">
              <input
                className={TransactionFieldClassName}
                value={values.responsibilityCenterCode ? `${values.responsibilityCenterCode} – ${values.responsibilityCenterName}` : ""}
                readOnly
                aria-readonly="true"
              />
            </TransactionField>
          </div>
        </TransactionSection>

        <TransactionSection number={2} title="Count Information" collapsible className="transaction-form-panel transaction-compact-fields">
          <div className="transaction-form-columns grid min-w-0 content-start gap-x-6 gap-y-2.5">
            <TransactionField compact label="Sheet No." isRequired={page.isManualNumbering} error={page.errors.sheetNo}>
              <input
                className={TransactionFieldClassName}
                value={values.sheetNo}
                readOnly={!page.isManualNumbering}
                onChange={(event) => page.setField("sheetNo", event.target.value)}
              />
            </TransactionField>
            <TransactionField compact controlId="pcf-rf-count-sheet-date" label="Date of Count" isRequired error={page.errors.countDate}>
              <TransactionDateInput
                id="pcf-rf-count-sheet-date"
                label="Date of Count"
                value={values.countDate}
                onChange={(value) => page.setField("countDate", value)}
                className={TransactionFieldClassName}
              />
            </TransactionField>
            <TransactionField compact controlId="pcf-rf-count-sheet-time" label="Time of Count" isRequired error={page.errors.countTime}>
              <input
                id="pcf-rf-count-sheet-time"
                type="time"
                className={TransactionFieldClassName}
                value={values.countTime}
                onChange={(event) => page.setField("countTime", event.target.value)}
              />
            </TransactionField>
            <TransactionField compact label="Status">
              <input className={TransactionFieldClassName} value={PcfRfCountSheetFormStatusLabels[values.status]} readOnly aria-readonly="true" />
            </TransactionField>
          </div>
        </TransactionSection>
      </div>

      <div className="grid min-w-0 gap-3 xl:grid-cols-2">
        <TransactionSection number={3} title="Cash Count" collapsible flush className="min-w-0">
          {page.isDenominationFallback ? (
            <p role="status" className="border-b border-darknavy/10 bg-citron/10 px-3 py-2 text-sm text-darknavy">
              The denomination list could not be loaded; the standard PHP denominations are shown.
            </p>
          ) : null}
          <PcfRfCountSheetDenominationTable denominations={values.denominations} totalCashOnHand={totals.totalCashOnHand} onQuantityChange={page.setQuantity} />
        </TransactionSection>

        <TransactionSection number={4} title="Checks" collapsible flush className="min-w-0" actions={refreshButton}>
          <PcfRfCountSheetUnreleasedChecksTable
            checks={page.checks}
            total={totals.totalUnreleasedChecks}
            error={page.sources.checksError}
            isLoading={page.sources.isFetching}
            emptyText={values.fundId ? undefined : "Select the fund to pull its checks."}
            countDate={values.countDate}
            onToggleOnHand={page.toggleCheckOnHand}
          />
          {values.onHandCheckKeys.length > 0 ? (
            <label className="flex items-start gap-2 border-t border-darknavy/10 bg-citron/10 px-3 py-2 text-sm text-darknavy">
              <input
                type="checkbox"
                className="mt-0.5"
                checked={Boolean(values.onHandChecksConfirmed)}
                onChange={(event) => page.setField("onHandChecksConfirmed", event.target.checked)}
              />
              <span>I confirm each check marked on hand is physically held by the custodian and has not been encashed. *</span>
            </label>
          ) : null}
        </TransactionSection>
      </div>

      <TransactionSection number={5} title={voucherLabels.section} collapsible flush className="min-w-0">
        <PcfRfCountSheetOutstandingVouchersTable
          fundType={values.fundType}
          vouchers={page.vouchers}
          total={totals.totalOutstandingPcvs}
          error={page.sources.vouchersError}
          isLoading={page.sources.isFetching}
        />
      </TransactionSection>

      <TransactionSection number={6} title="Reconciliation & Remarks" collapsible flush>
        <PcfRfCountSheetSummaryCard
          fundType={values.fundType}
          accountingMethod={accountingMethod}
          totals={totals}
          remarks={values.remarks}
          onRemarksChange={(remarks) => page.setField("remarks", remarks)}
        />
      </TransactionSection>

      <TransactionSection number={7} title="Attachments, Approval & Audit" collapsible flush>
        <ModuleApprovalAuditPanel
          compact
          layout="three-column"
          moduleName="PCF/RF Count Sheet"
          recordId={values.id}
          isUnsaved={!values.id}
          auditTrail={!values.id ? [{ label: "Not saved", detail: "Audit events will appear after this count sheet is saved." }] : undefined}
          attachments={
            <PcfRfCountSheetFileAttachmentFields
              attachments={values.attachments}
              isReadonly={false}
              onAttachmentsChange={(attachments) => page.setField("attachments", attachments)}
            />
          }
        />
      </TransactionSection>

      <AppDialog
        isOpen={page.isSubmitConfirmOpen}
        title="Submit PCF/RF Count Sheet?"
        description={submitMessage ?? "Submit this count sheet?"}
        confirmLabel="Submit"
        tone="default"
        iconTone="save"
        isPending={page.isSubmitting}
        onCancel={page.cancelSubmit}
        onConfirm={page.confirmSubmit}
      />

      <AppDialog
        isOpen={page.isDuplicateConfirmOpen}
        title="Save another count for this fund?"
        description={`${[values.fundCode, values.fundName].filter(Boolean).join(" ") || "This fund"} already has ${page.duplicates.length === 1 ? "a submitted count" : `${page.duplicates.length} submitted counts`} on this date (${page.duplicates
          .map((duplicate) => duplicate.sheetNo)
          .join(", ")}). Save this count as well?`}
        confirmLabel="Save"
        tone="default"
        isPending={page.isSubmitting}
        onCancel={page.cancelDuplicateSubmit}
        onConfirm={page.confirmDuplicateSubmit}
      />

      <ReportPreviewDrawer
        isOpen={page.isPreviewOpen}
        eyebrow="PCF/RF Count Sheet"
        title={`Print Preview: ${fundLabel} Count Sheet`}
        description={values.id ? "Review the saved Customized Reports layout for this count sheet." : "Preview of the unsaved count sheet."}
        onClose={page.closePreview}
        onGeneratePdf={report.isReady ? () => void report.openPdf() : undefined}
      >
        <PcfRfCountSheetReportFrame html={report.html} isReady={report.isReady} title={`Print preview: ${fundLabel} Count Sheet`} />
      </ReportPreviewDrawer>
    </div>
  );
}
