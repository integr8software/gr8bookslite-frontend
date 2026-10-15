"use client";

import Link from "next/link";
import {
  Ban,
  CheckCircle2,
  Clock3,
  Download,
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
  isServiceInvoiceActiveStatus,
} from "@/app/src/products/accounting/data/sales/service-invoice/ServiceInvoiceData";
import {
  ServiceInvoiceHref,
  ServiceInvoiceStatusFilterOptions,
  ServiceInvoiceTablePaginationStorageKey,
} from "@/app/src/products/accounting/constants/sales/service-invoice/ServiceInvoiceConstants";
import {
  useServiceInvoiceStore,
  useServiceInvoiceTable,
} from "@/app/src/products/accounting/hooks/sales/service-invoice/useServiceInvoice";
import type {
  ServiceInvoiceRecord,
  ServiceInvoiceStatus,
} from "@/app/src/products/accounting/types/sales/service-invoice/ServiceInvoiceTypes";
import { AmountRangePicker } from "@/app/src/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@/app/src/shared/ui/date-range-picker/DateRangePicker";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@/app/src/shared/ui/modules/screen-elements/ModuleHeader";
import {
  ModuleActionMenu,
  type ModuleActionMenuItem,
} from "@/app/src/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleStatisticCards } from "@/app/src/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@/app/src/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@/app/src/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { joinClasses } from "@/app/src/shared/ui/modules/record-list-tables/utils";
import { ServiceInvoiceRecordActions } from "@/app/src/products/accounting/ui/sales/service-invoice/overview/ServiceInvoiceRecordActions";

export function ServiceInvoiceListPage() {
  const { invoices, lastSyncedAt, updateInvoiceStatus } = useServiceInvoiceStore();
  const tableState = useServiceInvoiceTable(invoices);

  return (
    <section className="grid gap-5">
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
        actions={<ServiceInvoiceListHeaderActions />}
      />

      <ServiceInvoiceMetrics records={invoices} onStatusSelect={tableState.setStatusFilter} statusFilter={tableState.statusFilter} />

      <ModuleTable
        emptyDescription="Try a different transaction number, customer, invoice, reference, or status."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No service invoices matched"
        minWidthClassName="min-w-[88rem]"
        paginationLabel="entries"
        paginationStorageKey={ServiceInvoiceTablePaginationStorageKey}
        lastSyncedAt={lastSyncedAt}
        pageSizeOptions={[5, 10, 15, 20, 25, 50]}
        table={tableState.table}
        tableTitle="Service invoice entries"
        toolbar={
          <ModuleTableToolbar className="xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)_auto]">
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
              label="Gross Amount"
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
            <ModuleTableResetButton onClick={tableState.resetFilters} />
          </ModuleTableToolbar>
        }
        renderRow={({ id, original }) => (
          <tr key={id} className="module-table-row border-b border-darknavy/8 last:border-b-0">
            <td className="px-4 py-4 font-semibold text-skyblue">{original.transactionNo}</td>
            <td className="px-4 py-4">{formatServiceInvoiceDate(original.documentDate)}</td>
            <td className="px-4 py-4">{original.customerName}</td>
            <td className="px-4 py-4">{original.invoiceNo}</td>
            <td className="px-4 py-4">{original.referenceNo}</td>
            <td className="px-4 py-4 font-semibold text-darknavy">
              {formatServiceInvoiceCurrency(original.amount)}
            </td>
            <td className="px-4 py-4">
              <ServiceInvoiceStatusBadge status={original.status} />
            </td>
            <td className="px-4 py-4 text-center">
              <ServiceInvoiceRecordActions record={original} onUpdateStatus={updateInvoiceStatus} />
            </td>
          </tr>
        )}
      />
    </section>
  );
}

function ServiceInvoiceListHeaderActions() {
  return (
    <>
      <div className="flex lg:hidden">
        <ModuleActionMenu
          className="[&>button]:h-10 [&>button]:w-10"
          items={ServiceInvoiceListOverflowItems}
          label="Service invoice list actions"
        />
      </div>
      <div className="hidden items-center gap-2 lg:flex">
        <button type="button" className={moduleHeaderActionClassNames.secondary}>
          <Upload className="h-4 w-4" aria-hidden="true" />
          Upload
        </button>
        <button type="button" className={moduleHeaderActionClassNames.secondary}>
          <Download className="h-4 w-4" aria-hidden="true" />
          Export
        </button>
      </div>
      <Link href={`${ServiceInvoiceHref}/add`} className={moduleHeaderActionClassNames.primary}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        Start New Service Invoice
      </Link>
    </>
  );
}

const ServiceInvoiceListOverflowItems = [
  {
    icon: Upload,
    label: "Upload",
    onSelect: () => undefined,
    type: "button",
  },
  {
    icon: Download,
    label: "Export",
    onSelect: () => undefined,
    type: "button",
  },
] satisfies ModuleActionMenuItem[];

function ServiceInvoiceMetrics({ records, onStatusSelect, statusFilter }: { records: ServiceInvoiceRecord[]; onStatusSelect: (status: ServiceInvoiceStatus | "all") => void; statusFilter: string }) {
  const activeCount = records.filter((record) =>
    isServiceInvoiceActiveStatus(record.status),
  ).length;
  const postedCount = countServiceInvoicesByStatus(records, "Posted");
  const disapprovedCount = countServiceInvoicesByStatus(records, "Disapproved");
  const forApprovalCount = countServiceInvoicesByStatus(records, "For Approval");
  const cancelledCount = countServiceInvoicesByStatus(records, "Cancelled");

  return (
    <ModuleStatisticCards
      className="2xl:grid-cols-6"
      items={[
        {
          label: "Total Invoices",
          value: records.length,
          summary: "All time",
          icon: FileText,
          iconClassName: "bg-skyblue/20 text-skyblue",
          onClick: () => onStatusSelect("all"),
          isActive: statusFilter === "all",
        },
        {
          label: "Active",
          value: activeCount,
          summary: formatServiceInvoicePercentage(activeCount, records.length),
          icon: CheckCircle2,
          iconClassName: "bg-emerald-50 text-emerald-700",
        },
        {
          label: "For Approval",
          value: forApprovalCount,
          summary: formatServiceInvoicePercentage(forApprovalCount, records.length),
          icon: Clock3,
          iconClassName: "bg-offwhite text-darknavy",
          onClick: () => onStatusSelect("For Approval"),
          isActive: statusFilter === "For Approval",
        },
        {
          label: "Posted",
          value: postedCount,
          summary: formatServiceInvoicePercentage(postedCount, records.length),
          icon: CheckCircle2,
          iconClassName: "bg-citron/25 text-darknavy",
          onClick: () => onStatusSelect("Posted"),
          isActive: statusFilter === "Posted",
        },
        {
          label: "Disapproved",
          value: disapprovedCount,
          summary: formatServiceInvoicePercentage(disapprovedCount, records.length),
          icon: XCircle,
          iconClassName: "bg-coralpink/15 text-coralpink",
          onClick: () => onStatusSelect("Disapproved"),
          isActive: statusFilter === "Disapproved",
        },
        {
          label: "Cancelled",
          value: cancelledCount,
          summary: formatServiceInvoicePercentage(cancelledCount, records.length),
          icon: Ban,
          iconClassName: "bg-skyblue/15 text-skyblue",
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
