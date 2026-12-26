"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Ban, CalendarClock, Edit3, Eye, FileText, Plus, Search, Send } from "lucide-react";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  PostDatedCheckHref,
  PostDatedCheckOverviewTabs,
  PostDatedCheckPageSizeOptions,
  PostDatedCheckRegistryPaginationStorageKey,
  PostDatedCheckStatusFilterOptions,
  PostDatedCheckTypeFilterOptions,
} from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import { formatOfficialReceiptPercentage } from "@gr8books/frontend/products/books/data/cash-receipts/official-receipt/OfficialReceiptData";
import { useApprovalSubmissionMessage } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import { usePostDatedCheckOverviewPage } from "@gr8books/frontend/products/books/hooks/cash-receipts/post-dated-check/usePostDatedCheckOverviewPage";
import type {
  PostDatedCheckPermissions,
  PostDatedCheckRecord,
  PostDatedCheckStatus,
  PostDatedCheckType,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import { PostDatedCheckMonitoringPanel } from "@gr8books/frontend/products/books/ui/cash-receipts/post-dated-check/overview/PostDatedCheckMonitoringPanel";
import { PostDatedCheckSpotlightTutorial } from "@gr8books/frontend/products/books/ui/cash-receipts/post-dated-check/PostDatedCheckSpotlightTutorial";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import {
  getModuleStatusMetricIcon,
  getModuleStatusMetricIconClassName,
  ModuleStatusBadge,
} from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDateTime, formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

export function PostDatedCheckOverviewPage() {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  return <PostDatedCheckOverviewContent key={`${companyId}:${branchId}`} />;
}

function PostDatedCheckOverviewContent() {
  const page = usePostDatedCheckOverviewPage();
  const canView = page.permissions?.canView !== false;
  const isSubmitting = page.pendingAction?.action === "submit";
  const approvalMessage = useApprovalSubmissionMessage({
    moduleCode: "PDCW",
    amount: page.pendingAction?.record.totalAmount ?? 0,
    enabled: isSubmitting,
    documentLabel: "post dated check",
    completedVerb: "post",
  });
  const createStatusCard = (status: PostDatedCheckStatus, value: number, tone: "amber" | "blue" | "emerald" | "red" | "slate") => ({
    label: status,
    value,
    summary: formatOfficialReceiptPercentage(value, page.statistics.total),
    icon: getModuleStatusMetricIcon(status),
    iconClassName: getModuleStatusMetricIconClassName(status),
    tone,
    isActive: page.status === status,
    onClick: () => page.setStatus(status),
  });

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Post Dated Check"
        description="Register customer checks and track their maturity and release."
        eyebrow={
          <>
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
            Cash receipt
          </>
        }
        actions={
          page.permissions?.canCreate ? (
            <Link
              data-spotlight-id="maintenance-create-record"
              href={`${PostDatedCheckHref}/add`}
              className={moduleHeaderActionClassNames.primary}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Start New Post Dated Check
            </Link>
          ) : null
        }
      />
      {page.errorMessage ? (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-lg border border-coralpink/30 bg-coralpink/5 p-4 text-sm font-semibold text-coralpink"
        >
          {page.errorMessage}
          <button type="button" className="underline" onClick={page.retry}>
            Try again
          </button>
        </div>
      ) : null}
      {!page.hasBranch || !canView ? (
        <p role="status" className="rounded-lg border border-darknavy/10 bg-white p-6 text-sm text-darknavy/65 shadow-sm">
          {!page.hasBranch ? "Select a branch to view its Post Dated Checks." : "You do not have permission to view Post Dated Checks."}
        </p>
      ) : page.isLoading || page.hasData ? (
        <>
          {page.isLoading ? null : <PostDatedCheckSpotlightTutorial key={page.tab} tourId={page.tab} />}
          <div data-spotlight-id="post-dated-check-tabs">
            <ModuleTabs
              activeTab={page.tab}
              ariaLabel="Post Dated Check views"
              tabClassName="w-40 justify-center"
              tabs={PostDatedCheckOverviewTabs}
              onTabChange={page.setTab}
            />
          </div>
          {page.tab === "monitoring" ? (
            <PostDatedCheckMonitoringPanel
              dateRange={page.checkDateRange}
              isLoading={page.isLoading}
              isSyncing={page.isSyncing}
              lastSyncedAt={page.lastSyncedAt}
              search={page.checkSearch}
              status={page.checkStatus}
              summary={page.monitorSummary}
              table={page.checksTable}
              onDateRangeChange={page.setCheckDateRange}
              onReset={page.resetChecks}
              onSearchChange={page.setCheckSearch}
              onStatusChange={page.setCheckStatus}
            />
          ) : (
            <>
              <ModuleStatisticCards
                data-spotlight-id="post-dated-check-cards"
                compact
                columns="six"
                isLoading={page.isLoading}
                items={[
                  {
                    label: "Total",
                    value: page.statistics.total,
                    summary: "All time",
                    icon: FileText,
                    tone: "violet",
                    isActive: page.status === "all",
                    onClick: () => page.setStatus("all"),
                  },
                  createStatusCard("Posted", page.statistics.posted, "emerald"),
                  createStatusCard("For Approval", page.statistics.forApproval, "amber"),
                  createStatusCard("Draft", page.statistics.draft, "blue"),
                  createStatusCard("Disapproved", page.statistics.disapproved, "red"),
                  createStatusCard("Cancelled", page.statistics.cancelled, "slate"),
                ]}
              />
              <ModuleTable
                density="compact"
                emptyDescription="Try a different registry, party, bank, date range, total amount, type, or status."
                emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
                emptyTitle="No Post Dated Check found"
                isLoading={page.isLoading}
                isSyncing={page.isSyncing}
                lastSyncedAt={page.lastSyncedAt}
                minWidthClassName="min-w-[74rem]"
                pageSizeOptions={PostDatedCheckPageSizeOptions}
                paginationLabel="registries"
                paginationStorageKey={PostDatedCheckRegistryPaginationStorageKey}
                table={page.registryTable}
                tableTitle="Post Dated Checks"
                toolbar={
                  <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 xl:!grid-cols-[minmax(0,1fr)_auto]">
                    <div
                      data-spotlight-id="maintenance-table-filters"
                      className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(14rem,2fr)_repeat(4,minmax(9rem,1fr))]"
                    >
                      <ModuleTableSearch
                        label="Search Post Dated Checks"
                        placeholder="Search by registry no., party, bank, check no., or reference"
                        value={page.search}
                        onChange={page.setSearch}
                      />
                      <DateRangePicker label="Registry Date Range" value={page.dateRange} onChange={page.setDateRange} />
                      <AmountRangePicker label="Total Amount" value={page.amountRange} onChange={page.setAmountRange} />
                      <ModuleTableFilterSelect
                        label="Type"
                        value={page.type}
                        options={PostDatedCheckTypeFilterOptions}
                        onChange={(value) => page.setType(value as PostDatedCheckType | "all")}
                      />
                      <ModuleTableFilterSelect
                        label="Status"
                        value={page.status}
                        options={PostDatedCheckStatusFilterOptions}
                        onChange={(value) => page.setStatus(value as PostDatedCheckStatus | "all")}
                      />
                    </div>
                    <div data-spotlight-id="maintenance-table-options" className="grid grid-cols-2 gap-2 xl:w-[7rem]">
                      <ModuleTableColumnVisibilityButton table={page.registryTable} />
                      <ModuleTableResetButton className="px-2" isRefreshing={page.isSyncing} onClick={page.resetRegistry}>
                        Reset filters and refresh
                      </ModuleTableResetButton>
                    </div>
                  </ModuleTableToolbar>
                }
                renderRow={(row) => {
                  const record = row.original;
                  const cells: Record<string, ReactNode> = {
                    registryNo: (
                      <Link className="font-semibold text-skyblue hover:underline" href={`${PostDatedCheckHref}/view/${record.id}`}>
                        {record.registryNo}
                      </Link>
                    ),
                    registryDate: formatTransactionDisplayDate(record.registryDate),
                    type: record.type,
                    partyName: record.partyName,
                    totalAmount: <span className="font-semibold tabular-nums text-darknavy">{formatCurrency(record.totalAmount)}</span>,
                    status: <ModuleStatusBadge status={record.status} />,
                    createdBy: record.createdBy ?? "",
                    createdAt: formatDateTime(record.createdAt, { emptyValue: "", locale: "en-US" }),
                    updatedBy: record.updatedBy ?? "",
                    updatedAt: formatDateTime(record.updatedAt, { emptyValue: "", locale: "en-US" }),
                    actions: (
                      <RegistryActions
                        record={record}
                        isPending={page.isActionPending}
                        permissions={page.permissions}
                        onAction={(action) => page.requestAction(action, record)}
                      />
                    ),
                  };
                  return (
                    <tr key={row.id} className="module-table-row border-b border-darknavy/8 last:border-b-0">
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className={cell.column.id === "actions" ? "text-center" : undefined}>
                          {cells[cell.column.id]}
                        </td>
                      ))}
                    </tr>
                  );
                }}
              />
            </>
          )}
        </>
      ) : null}
      <AppDialog
        isOpen={page.pendingAction !== null}
        isPending={page.isActionPending}
        title={isSubmitting ? "Submit Post Dated Check?" : "Cancel Post Dated Check?"}
        description={
          isSubmitting
            ? approvalMessage
              ? `${approvalMessage} Once posted, it can no longer be changed.`
              : "An applicable approval rule will route this registry for approval. Otherwise, it will post now and can no longer be changed."
            : "This cancels the draft and frees its checks. It cannot be undone."
        }
        confirmLabel={isSubmitting ? "Submit" : "Cancel Draft"}
        tone={isSubmitting ? "question" : "danger"}
        onCancel={page.closeAction}
        onConfirm={page.confirmAction}
      />
    </section>
  );
}

function RegistryActions({
  record,
  isPending,
  permissions,
  onAction,
}: {
  record: PostDatedCheckRecord;
  isPending: boolean;
  permissions?: PostDatedCheckPermissions;
  onAction: (action: "submit" | "cancel") => void;
}) {
  const isDraft = record.status === "Draft";
  const canUpdate = isDraft && Boolean(permissions?.canUpdate);
  const menuItems: ModuleActionMenuItem[] = [];
  if (canUpdate)
    menuItems.push({ type: "button", icon: Send, label: "Submit for Approval", disabled: isPending, onSelect: () => onAction("submit") });
  if (isDraft && permissions?.canCancel)
    menuItems.push({ type: "button", icon: Ban, label: "Cancel", tone: "danger", disabled: isPending, onSelect: () => onAction("cancel") });

  return (
    <ModuleTableActions className="justify-center!">
      <ModuleTableActionLink
        href={`${PostDatedCheckHref}/view/${record.id}`}
        icon={Eye}
        label={`View Post Dated Check ${record.registryNo}`}
        title="View"
        variant="view"
      />
      {canUpdate ? (
        <ModuleTableActionLink
          href={`${PostDatedCheckHref}/edit/${record.id}`}
          icon={Edit3}
          label={`Edit Post Dated Check ${record.registryNo}`}
          title="Edit"
          variant="edit"
        />
      ) : (
        <ModuleTableActionButton disabled icon={Edit3} label={`Edit Post Dated Check ${record.registryNo}`} title="Edit" variant="edit" />
      )}
      {menuItems.length ? (
        <ModuleActionMenu
          className="[&>button]:h-9 [&>button]:w-9"
          items={menuItems}
          label={`More actions for Post Dated Check ${record.registryNo}`}
        />
      ) : null}
    </ModuleTableActions>
  );
}
