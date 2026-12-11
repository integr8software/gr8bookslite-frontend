"use client";

import { Ban, CheckCheck, Clock, HandCoins, Home, RefreshCw, Search } from "lucide-react";
import {
  CashAndCheckReleaseColumnWidths,
  CashAndCheckReleaseModuleTitle,
  CashAndCheckReleasePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-and-check-release/CashAndCheckReleaseConstants";
import { useCashAndCheckReleaseListPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-and-check-release/useCashAndCheckReleaseListPage";
import { CashAndCheckReleaseTableRow } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-and-check-release/CashAndCheckReleaseTableRow";
import { CashAndCheckReleaseTableToolbar } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-and-check-release/CashAndCheckReleaseTableToolbar";
import { DisbursementVoucherCheckStatusDialog } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/action/DisbursementVoucherCheckStatusDialog";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

/**
 * Cash and Check Release (decision 2026-12-02): the cash of every Posted or Closed Cash Voucher (Release, Correct, Undo)
 * and every check issued by Posted or Closed Disbursement Vouchers (also Clear and Cancel).
 * A Cash Advance, fund payment or Request for Payment moves forward only after its cash or all its checks are released.
 * The backend enforces the Cash and Check Release (CCR) update permission for each action.
 */
export function CashAndCheckReleaseListPage() {
  const page = useCashAndCheckReleaseListPage();
  const totals = page.statusTotals;

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={CashAndCheckReleaseModuleTitle}
        description="Release cash from Cash Vouchers, and release, clear, or cancel checks from Disbursement Vouchers."
        eyebrow={
          <>
            <Home className="h-3.5 w-3.5" aria-hidden="true" /> Cash disbursement
          </>
        }
      />

      <ModuleStatisticCards
        compact
        isLoading={page.isLoading}
        items={[
          { label: "Unreleased", value: totals.UNRELEASED.count, summary: formatCurrency(totals.UNRELEASED.amount), icon: Clock, tone: "amber" },
          { label: "Released", value: totals.RELEASED.count, summary: formatCurrency(totals.RELEASED.amount), icon: HandCoins, tone: "blue" },
          { label: "Cleared", value: totals.CLEARED.count, summary: formatCurrency(totals.CLEARED.amount), icon: CheckCheck, tone: "emerald" },
          { label: "Cancelled", value: totals.CANCELLED.count, summary: formatCurrency(totals.CANCELLED.amount), icon: Ban, tone: "red" },
        ]}
      />

      {page.error ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-coralpink/30 bg-coralpink/5 px-4 py-3 text-sm text-coralpink">
          <span>{page.error}</span>
          <button type="button" onClick={page.refreshRecords} className="inline-flex items-center gap-1.5 font-semibold underline">
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Retry
          </button>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="Try another check no., voucher no., payee, bank, date range, type, or status."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No Cash or Checks Found"
          isLoading={page.isLoading}
          lastSyncedAt={page.lastSyncedAt}
          minWidthClassName="min-w-full"
          paginationLabel="records"
          paginationStorageKey={CashAndCheckReleasePaginationStorageKey}
          table={page.table}
          tableTitle="Cash and Checks"
          toolbar={<CashAndCheckReleaseTableToolbar page={page} />}
          columnWidths={CashAndCheckReleaseColumnWidths}
          renderRow={(row) => <CashAndCheckReleaseTableRow key={row.id} row={row} canUpdate onAction={page.openAction} />}
        />
      </div>

      {page.form ? (
        <DisbursementVoucherCheckStatusDialog
          form={page.form}
          cashVoucherNo={page.form.voucherType === "CV" ? page.form.voucherNo : undefined}
          isSaving={page.isSaving}
          onCancel={page.closeAction}
          onConfirm={page.submit}
          onChange={page.updateForm}
        />
      ) : null}
    </section>
  );
}
