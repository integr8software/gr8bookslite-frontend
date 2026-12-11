"use client";

import Link from "next/link";
import { FileSpreadsheet, Plus, Search } from "lucide-react";
import {
  BeginningBalanceUploaderAddLink,
  BeginningBalanceUploaderStatuses,
  BeginningBalanceUploaderTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import { useBeginningBalanceUploaderOverviewPage } from "@gr8books/frontend/products/books/hooks/other-transactions/beginning-balance-uploader/useBeginningBalanceUploaderOverviewPage";
import { BeginningBalanceUploaderTableRow } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/overview/BeginningBalanceUploaderTableRow";
import { BeginningBalanceUploaderTableToolbar } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/overview/BeginningBalanceUploaderTableToolbar";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";

export function BeginningBalanceUploaderOverviewPage() {
  const page = useBeginningBalanceUploaderOverviewPage();

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        title="Beginning Balance Uploader"
        titleAs="h1"
        description="Prepare, review, and manage opening accounting balances before posting."
        eyebrow={
          <>
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            Other transactions
          </>
        }
        actions={
          <Link
            data-spotlight-id="maintenance-create-record"
            href={BeginningBalanceUploaderAddLink}
            className={moduleHeaderActionClassNames.primary}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create New Beginning Balance
          </Link>
        }
      />

      <ModuleStatisticCards
        className="2xl:grid-cols-6"
        isLoading={page.isLoading}
        items={page.statisticCards}
      />

      <div
        className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm"
        data-spotlight-id="maintenance-table"
      >
        <ModuleTable
          variant="embedded"
          emptyDescription="Try adjusting your search query, status, date range, or amount range."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No beginning balances found"
          minWidthClassName="min-w-[82rem]"
          paginationLabel="entries"
          paginationStorageKey={BeginningBalanceUploaderTablePaginationStorageKey}
          isLoading={page.isLoading}
          isSyncing={page.isRefreshing}
          lastSyncedAt={page.lastSyncedAt}
          table={page.table}
          tableTitle="Beginning balances"
          toolbar={
            <BeginningBalanceUploaderTableToolbar
              onRefresh={page.handleRefresh}
              page={page}
            />
          }
          renderRow={(row) => (
            <BeginningBalanceUploaderTableRow
              key={row.id}
              row={row}
              onDeleteRecord={page.setPendingDeleteRecord}
              onUpdateStatus={page.handleUpdateStatus}
            />
          )}
        />
      </div>

      <AppDialog
        isOpen={Boolean(page.pendingDeleteRecord)}
        isPending={page.isMutating}
        title="Delete Beginning Balance Uploader?"
        description={`This will delete ${page.pendingDeleteRecord?.transactionNumber ?? "the selected beginning balance"}. This action cannot be undone.`}
        confirmLabel="Delete Beginning Balance"
        cancelLabel="Cancel"
        tone="danger"
        onCancel={() => page.setPendingDeleteRecord(null)}
        onConfirm={page.handleConfirmDelete}
      />

      <AppDialog
        isOpen={Boolean(page.pendingStatusAction)}
        isPending={page.isMutating}
        title={`${
          page.pendingStatusAction?.status === "Posted"
            ? "Post"
            : page.pendingStatusAction?.status === BeginningBalanceUploaderStatuses.Cancelled
              ? "Cancel"
              : page.pendingStatusAction?.status === "Disapproved"
                ? "Disapprove"
                : page.pendingStatusAction?.status === "For Approval"
                  ? "Submit for Approval"
                  : "Update"
        } Beginning Balance Uploader?`}
        description={`Are you sure you want to change the status of ${
          page.pendingStatusAction?.record.transactionNumber ?? "this record"
        } to ${page.pendingStatusAction?.status}?`}
        confirmLabel={
          page.pendingStatusAction?.status === "Posted"
            ? "Post"
            : page.pendingStatusAction?.status === BeginningBalanceUploaderStatuses.Cancelled
              ? "Cancel Upload"
              : page.pendingStatusAction?.status === "Disapproved"
                ? "Disapprove"
                : page.pendingStatusAction?.status === "For Approval"
                  ? "Submit for Approval"
                  : "Confirm"
        }
        cancelLabel="Cancel"
        tone={
          page.pendingStatusAction?.status === BeginningBalanceUploaderStatuses.Cancelled ||
          page.pendingStatusAction?.status === "Disapproved"
            ? "danger"
            : "default"
        }
        iconTone={
          page.pendingStatusAction?.status === BeginningBalanceUploaderStatuses.Cancelled
            ? "cancel"
            : page.pendingStatusAction?.status === "Disapproved"
              ? "disapprove"
              : page.pendingStatusAction?.status === "Posted"
                ? "approve"
                : "update"
        }
        onCancel={() => page.setPendingStatusAction(null)}
        onConfirm={page.handleConfirmStatusAction}
      />
    </section>
  );
}
