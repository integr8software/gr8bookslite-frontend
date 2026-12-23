"use client";

import { getModuleStatusMetricIcon, getModuleStatusMetricIconClassName } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Ban,
  CheckCircle2,
  Clock3,
  FileText,
  Plus,
  Search,
  Upload,
  XCircle,
} from "lucide-react";
import {
  countServiceInvoicesByStatus,
  formatServiceInvoiceCurrency,
  formatServiceInvoiceDate,
  formatServiceInvoicePercentage,
} from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceData";
import {
  ServiceInvoiceHref,
  ServiceInvoiceStatusFilterOptions,
  ServiceInvoiceTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/sales/service-invoice/ServiceInvoiceConstants";
import {
  mapListInvoice,
  useServiceInvoiceStore,
  useServiceInvoiceTable,
} from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoice";
import type {
  ServiceInvoiceRecord,
  ServiceInvoiceStatus,
} from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
  ModuleActionMenu,
  type ModuleActionMenuItem,
} from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableExportButton,
  type ModuleTableExportColumn,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { fetchAllServiceInvoices } from "@gr8books/frontend/products/books/services/sales/service-invoice/ServiceInvoiceApi";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { ServiceInvoiceUploadDialog } from "@gr8books/frontend/products/books/ui/sales/service-invoice/overview/ServiceInvoiceUploadDialog";
import { ServiceInvoiceRecordActions } from "@gr8books/frontend/products/books/ui/sales/service-invoice/overview/ServiceInvoiceRecordActions";

export function ServiceInvoiceListPage() {
  const { invoices, isLoading, isRefreshing, lastSyncedAt, permissions, refreshRecords, total, updateInvoiceStatus } = useServiceInvoiceStore();
  const tableState = useServiceInvoiceTable(invoices);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // The list holds the latest 500 invoices; an export of a longer list loads the rest first.
  async function loadExportRows(scope: "all" | "filtered") {
    if (invoices.length >= total) return scope === "all" ? invoices : tableState.filteredRows;
    try {
      const records = (await fetchAllServiceInvoices(activeBranchId)).map(mapListInvoice);
      return scope === "all" ? records : tableState.filterInvoices(records);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to load all service invoices for the export."));
      return null;
    }
  }

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Service Invoice"
        description="Prepare service billing, tax amounts, project references, and invoice line entries."
        eyebrow={
          <>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Sales
          </>
        }
        actions={<ServiceInvoiceListHeaderActions canUpload={permissions?.canCreate ?? false} onUpload={() => setIsUploadOpen(true)} />}
      />

      <ServiceInvoiceMetrics records={invoices} onStatusSelect={tableState.setStatusFilter} statusFilter={tableState.statusFilter} />

      <ModuleTable
        density="compact"
        emptyDescription="Try a different transaction number, customer, invoice, reference, or status."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No service invoices matched"
        isLoading={isLoading}
        isSyncing={isRefreshing}
        minWidthClassName="min-w-[74rem]"
        paginationLabel="entries"
        paginationStorageKey={ServiceInvoiceTablePaginationStorageKey}
        lastSyncedAt={lastSyncedAt}
        pageSizeOptions={[5, 10, 15, 20, 25, 50]}
        table={tableState.table}
        tableTitle="Service Invoice Entries"
        toolbar={
          <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 xl:!grid-cols-[minmax(0,1fr)_auto]">
            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)]">
            <ModuleTableSearch
              label="Search service invoices"
              value={tableState.query}
              onChange={tableState.setQuery}
              placeholder="Search by trans no., customer, invoice no., or reference"
            />
            <DateRangePicker
              label="Date Range"
              value={tableState.dateRange}
              onChange={tableState.setDateRange}
            />
            <AmountRangePicker
              label="Total Amount"
              value={tableState.amountRange}
              onChange={tableState.setAmountRange}
            />
            <ModuleTableFilterSelect
              label="Status"
              value={tableState.statusFilter}
              options={ServiceInvoiceStatusFilterOptions}
              onChange={(value) =>
                tableState.setStatusFilter(
                  value as Parameters<typeof tableState.setStatusFilter>[0],
                )
              }
            />
            </div>
            <div className={joinClasses("grid gap-2", permissions?.canExport ? "grid-cols-3 xl:w-[10.5rem]" : "grid-cols-2 xl:w-[7rem]")}>
              <ModuleTableColumnVisibilityButton table={tableState.table} />
              {permissions?.canExport ? (
                <ModuleTableExportButton
                  allRows={invoices}
                  columns={ServiceInvoiceExportColumns}
                  fileName="service-invoices"
                  filteredRows={tableState.filteredRows}
                  isFiltered={tableState.hasActiveFilters}
                  loadRows={loadExportRows}
                  table={tableState.table}
                  title="Service Invoices"
                />
              ) : null}
              <ModuleTableResetButton className="px-2" isRefreshing={isRefreshing} onClick={refreshRecords} />
            </div>
          </ModuleTableToolbar>
        }
        renderRow={(row) => {
          const record = row.original;
          const cells = {
            transactionNo: record.transactionNo,
            documentDate: formatServiceInvoiceDate(record.documentDate),
            customerName: record.customerName,
            invoiceNo: record.invoiceNo,
            referenceNo: record.referenceNo,
            amount: formatServiceInvoiceCurrency(record.amount),
            status: <ServiceInvoiceStatusBadge status={record.status} />,
            actions: <ServiceInvoiceRecordActions record={record} onUpdateStatus={updateInvoiceStatus} />,
          };

          return (
            <tr key={row.id} className="module-table-row border-b border-darknavy/8 last:border-b-0">
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={cell.column.id === "transactionNo" ? "font-semibold text-skyblue" : cell.column.id === "amount" ? "font-semibold text-darknavy" : cell.column.id === "actions" ? "text-center" : undefined}
                >
                  {cells[cell.column.id as keyof typeof cells]}
                </td>
              ))}
            </tr>
          );
        }}
      />
      {isUploadOpen ? <ServiceInvoiceUploadDialog onClose={() => setIsUploadOpen(false)} /> : null}
    </section>
  );
}

function ServiceInvoiceListHeaderActions({ canUpload, onUpload }: { canUpload: boolean; onUpload: () => void }) {
  return (
    <>
      {canUpload ? (
        <>
      <div className="flex lg:hidden">
        <ModuleActionMenu
          className="[&>button]:h-10 [&>button]:w-10"
          items={[{ icon: Upload, label: "Upload", onSelect: onUpload, type: "button" }] satisfies ModuleActionMenuItem[]}
          label="Service invoice list actions"
        />
      </div>
      <div className="hidden items-center gap-2 lg:flex">
        <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onUpload}>
          <Upload className="h-4 w-4" aria-hidden="true" />
          Upload
        </button>
      </div>
        </>
      ) : null}
      <Link href={`${ServiceInvoiceHref}/add`} className={moduleHeaderActionClassNames.primary}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        Start New Service Invoice
      </Link>
    </>
  );
}

const ServiceInvoiceExportColumns: ModuleTableExportColumn<ServiceInvoiceRecord>[] = [
  { id: "transactionNo", header: "Trans No.", value: "transactionNo" },
  { id: "documentDate", header: "Document Date", value: "documentDate" },
  { id: "customerName", header: "Customer Name", value: "customerName" },
  { id: "invoiceNo", header: "Invoice No.", value: "invoiceNo" },
  { id: "referenceNo", header: "Reference No.", value: "referenceNo" },
  { id: "amount", header: "Gross Amount", isNumeric: true, value: (record) => record.amount.toFixed(2) },
  { id: "status", header: "Status", value: "status" },
];

function ServiceInvoiceMetrics({ records, onStatusSelect, statusFilter }: { records: ServiceInvoiceRecord[]; onStatusSelect: (status: ServiceInvoiceStatus | "all") => void; statusFilter: string }) {
  const draftCount = countServiceInvoicesByStatus(records, "Draft");
  const postedCount = countServiceInvoicesByStatus(records, "Posted");
  const disapprovedCount = countServiceInvoicesByStatus(records, "Disapproved");
  const forApprovalCount = countServiceInvoicesByStatus(records, "For Approval");
  const cancelledCount = countServiceInvoicesByStatus(records, "Cancelled");

  return (
    <ModuleStatisticCards
      compact
      columns="six"
      items={[
        {
          label: "Total",
          value: records.length,
          summary: "All time",
          icon: FileText,
          tone: "violet",
          onClick: () => onStatusSelect("all"),
          isActive: statusFilter === "all",
        },
        {
          label: "Posted",
          value: postedCount,
          summary: formatServiceInvoicePercentage(postedCount, records.length),
          icon: getModuleStatusMetricIcon("Posted"),
          iconClassName: getModuleStatusMetricIconClassName("Posted"),
          tone: "emerald",
          onClick: () => onStatusSelect("Posted"),
          isActive: statusFilter === "Posted",
        },
        {
          label: "For Approval",
          value: forApprovalCount,
          summary: formatServiceInvoicePercentage(forApprovalCount, records.length),
          icon: getModuleStatusMetricIcon("For Approval"),
          iconClassName: getModuleStatusMetricIconClassName("For Approval"),
          tone: "amber",
          onClick: () => onStatusSelect("For Approval"),
          isActive: statusFilter === "For Approval",
        },
        {
          label: "Draft",
          value: draftCount,
          summary: formatServiceInvoicePercentage(draftCount, records.length),
          icon: getModuleStatusMetricIcon("Draft"),
          iconClassName: getModuleStatusMetricIconClassName("Draft"),
          tone: "blue",
          onClick: () => onStatusSelect("Draft"),
          isActive: statusFilter === "Draft",
        },
        {
          label: "Disapproved",
          value: disapprovedCount,
          summary: formatServiceInvoicePercentage(disapprovedCount, records.length),
          icon: getModuleStatusMetricIcon("Disapproved"),
          iconClassName: getModuleStatusMetricIconClassName("Disapproved"),
          tone: "red",
          onClick: () => onStatusSelect("Disapproved"),
          isActive: statusFilter === "Disapproved",
        },
        {
          label: "Cancelled",
          value: cancelledCount,
          summary: formatServiceInvoicePercentage(cancelledCount, records.length),
          icon: getModuleStatusMetricIcon("Cancelled"),
          iconClassName: getModuleStatusMetricIconClassName("Cancelled"),
          tone: "slate",
          onClick: () => onStatusSelect("Cancelled"),
          isActive: statusFilter === "Cancelled",
        },
      ]}
    />
  );
}

function ServiceInvoiceStatusBadge({ status }: { status: ServiceInvoiceStatus }) {
  const Icon = statusIconByStatus[status] ?? Clock3;

  return (
    <span
      className={joinClasses(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold",
        statusClassNameByStatus[status] ?? "bg-offwhite text-darknavy/70",
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {status}
    </span>
  );
}

const statusIconByStatus = {
  Cancelled: Ban,
  Disapproved: XCircle,
  Draft: Clock3,
  "For Approval": Clock3,
  Posted: CheckCircle2,
} satisfies Record<ServiceInvoiceStatus, typeof CheckCircle2>;

const statusClassNameByStatus = {
  Cancelled: "bg-darknavy/10 text-darknavy/70",
  Disapproved: "bg-coralpink/15 text-coralpink",
  Draft: "bg-offwhite text-darknavy/70",
  "For Approval": "bg-offwhite text-darknavy",
  Posted: "bg-citron/25 text-darknavy",
} satisfies Record<ServiceInvoiceStatus, string>;
