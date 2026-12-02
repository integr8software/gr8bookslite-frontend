"use client";

import { Ban, CheckCheck, Clock, HandCoins, Home, RefreshCw, Search } from "lucide-react";
import {
  PaymentAndCheckReleaseColumnWidths,
  PaymentAndCheckReleaseModuleTitle,
  PaymentAndCheckReleasePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/payment-and-check-release/PaymentAndCheckReleaseConstants";
import { usePaymentAndCheckReleaseListPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/payment-and-check-release/usePaymentAndCheckReleaseListPage";
import { PaymentAndCheckReleaseTableRow } from "@gr8books/frontend/products/books/ui/cash-disbursement/payment-and-check-release/PaymentAndCheckReleaseTableRow";
import { PaymentAndCheckReleaseTableToolbar } from "@gr8books/frontend/products/books/ui/cash-disbursement/payment-and-check-release/PaymentAndCheckReleaseTableToolbar";
import { DisbursementVoucherCheckStatusDialog } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/action/DisbursementVoucherCheckStatusDialog";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

/**
 * Check Releasing: every check issued by Posted or Closed Disbursement Vouchers, with Release, Clear and Cancel actions.
 * A Cash Advance released or reimbursed by check moves forward only after all checks on its DV are released.
 * The backend enforces the Check Releasing (CHKR) update permission for each action.
 */
export function PaymentAndCheckReleaseListPage() {
  const page = usePaymentAndCheckReleaseListPage();
  const totals = page.statusTotals;

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={PaymentAndCheckReleaseModuleTitle}
        description="Release, clear, or cancel checks issued by Disbursement Vouchers."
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
          emptyDescription="Try another check no., DV no., payee, bank, check date range, or status."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No Checks Found"
          isLoading={page.isLoading}
          lastSyncedAt={page.lastSyncedAt}
          minWidthClassName="min-w-full"
          paginationLabel="checks"
          paginationStorageKey={PaymentAndCheckReleasePaginationStorageKey}
          table={page.table}
          tableTitle="Disbursement Voucher Checks"
          toolbar={<PaymentAndCheckReleaseTableToolbar page={page} />}
          columnWidths={PaymentAndCheckReleaseColumnWidths}
          renderRow={(row) => <PaymentAndCheckReleaseTableRow key={row.id} row={row} canUpdate onAction={page.openAction} />}
        />
      </div>

      {page.form ? (
        <DisbursementVoucherCheckStatusDialog form={page.form} isSaving={page.isSaving} onCancel={page.closeAction} onConfirm={page.submit} onChange={page.updateForm} />
      ) : null}
    </section>
  );
}
