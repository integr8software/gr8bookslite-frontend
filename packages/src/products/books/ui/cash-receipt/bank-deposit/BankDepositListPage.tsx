"use client";

import Link from "next/link";
import { Ban, CheckCircle2, Clock3, Landmark, Plus } from "lucide-react";
import {
  BankDepositHref,
  BankDepositStatusFilterOptions,
} from "@gr8books/frontend/products/books/constants/cash-receipt/bank-deposit/BankDepositConstants";
import { useBankDepositListPage } from "@gr8books/frontend/products/books/hooks/cash-receipt/bank-deposit/useBankDepositListPage";
import type { BankDepositStatusFilter } from "@gr8books/frontend/products/books/types/cash-receipt/bank-deposit/BankDepositTypes";
import { BankDepositTable } from "@gr8books/frontend/products/books/ui/cash-receipt/bank-deposit/BankDepositTable";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function BankDepositListPage() {
  const page = useBankDepositListPage();
  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Bank Deposit"
        description="Record cash and check receipts deposited to a company bank account."
        eyebrow="Cash Receipt"
        actions={
          page.canCreate && (
            <Link href={`${BankDepositHref}/add`} className={moduleHeaderActionClassNames.primary}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Deposit
            </Link>
          )
        }
      />
      <ModuleStatisticCards
        compact
        isLoading={page.isLoading}
        items={[
          {
            label: "Total",
            value: page.statistics.total,
            summary: "Selected branch",
            icon: Landmark,
            tone: "violet",
            onClick: () => page.setStatusFilter("all"),
            isActive: page.statusFilter === "all",
          },
          {
            label: "Draft",
            value: page.statistics.draft,
            summary: "Awaiting posting",
            icon: Clock3,
            tone: "blue",
            onClick: () => page.setStatusFilter("DRAFT"),
            isActive: page.statusFilter === "DRAFT",
          },
          {
            label: "Posted",
            value: page.statistics.posted,
            summary: "Recorded deposits",
            icon: CheckCircle2,
            tone: "emerald",
            onClick: () => page.setStatusFilter("POSTED"),
            isActive: page.statusFilter === "POSTED",
          },
          {
            label: "Cancelled",
            value: page.statistics.cancelled,
            summary: "Released receipt items",
            icon: Ban,
            tone: "slate",
            onClick: () => page.setStatusFilter("CANCELLED"),
            isActive: page.statusFilter === "CANCELLED",
          },
        ]}
      />
      {page.error && (
        <p role="alert" className="rounded-md border border-coralpink/30 bg-coralpink/5 p-3 text-sm text-coralpink">
          {page.error}
        </p>
      )}
      <section className="module-table-density-compact isolate overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm shadow-darknavy/5">
        <ModuleTableToolbar className="!grid-cols-1 !gap-2 border-b border-darknavy/10 !p-3 xl:!grid-cols-[minmax(0,1fr)_auto]">
          <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(12rem,1fr)]">
            <ModuleTableSearch
              label="Search bank deposits"
              value={page.query}
              onChange={page.setQuery}
              placeholder="Search deposit no., bank, account, or reference"
            />
            <DateRangePicker label="Deposit Date" value={page.dateRange} onChange={page.setDateRange} />
            <ModuleTableFilterSelect
              label="Status"
              value={page.statusFilter}
              options={BankDepositStatusFilterOptions}
              onChange={(value) => page.setStatusFilter(value as BankDepositStatusFilter)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 xl:w-[7rem]">
            <ModuleTableColumnVisibilityButton table={page.table} />
            <ModuleTableResetButton
              onClick={page.refresh}
              isRefreshing={page.isRefreshing}
              disabled={page.isRefreshing || !page.canCreate}
            />
          </div>
        </ModuleTableToolbar>
        {page.hasFilters && (
          <div className="flex items-center justify-between border-b border-darknavy/10 px-3 py-2 text-xs text-darknavy/60">
            <span>Filters applied</span>
            <button type="button" onClick={page.clearFilters} className="font-semibold text-skyblue hover:underline">
              Clear filters
            </button>
          </div>
        )}
        <BankDepositTable table={page.table} isLoading={page.isLoading} error={page.error} hasFilters={page.hasFilters} />
      </section>
    </section>
  );
}
