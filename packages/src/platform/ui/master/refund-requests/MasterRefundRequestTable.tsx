"use client";

import { Undo2 } from "lucide-react";
import {
  MasterRefundRequestPaginationStorageKey,
  MasterRefundRequestStatusFilterOptions,
} from "@gr8books/frontend/platform/constants/master/refund-requests/MasterRefundRequestConstants";
import type { useMasterRefundRequestListPage } from "@gr8books/frontend/platform/hooks/master/refund-requests/useMasterRefundRequestListPage";
import type {
  MasterRefundRequestRecord,
  MasterRefundRequestStatusFilter,
} from "@gr8books/frontend/platform/types/master/refund-requests/MasterRefundRequestTypes";
import { MasterRefundRequestTableRow } from "@gr8books/frontend/platform/ui/master/refund-requests/MasterRefundRequestTableRow";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleTableFilterSelect, ModuleTableToolbar } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

type MasterRefundRequestTableProps = Pick<
  ReturnType<typeof useMasterRefundRequestListPage>,
  "isLoading" | "openRetry" | "openReview" | "setStatusFilter" | "statusFilter" | "table"
>;

export function MasterRefundRequestTable({ isLoading, openRetry, openReview, setStatusFilter, statusFilter, table }: MasterRefundRequestTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable<MasterRefundRequestRecord>
        variant="embedded"
        isLoading={isLoading}
        emptyDescription="Try a different status."
        emptyIcon={<Undo2 className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No refund requests found"
        minWidthClassName="min-w-[96rem]"
        paginationStorageKey={MasterRefundRequestPaginationStorageKey}
        table={table}
        toolbar={
          <ModuleTableToolbar className="lg:grid-cols-[minmax(11rem,16rem)]">
            <ModuleTableFilterSelect
              label="Status"
              value={statusFilter}
              options={MasterRefundRequestStatusFilterOptions.map((option) => ({ label: option.label, value: option.value }))}
              onChange={(value) => setStatusFilter(value as MasterRefundRequestStatusFilter)}
            />
          </ModuleTableToolbar>
        }
        renderRow={(row) => <MasterRefundRequestTableRow key={row.id} record={row.original} onRetry={openRetry} onReview={openReview} />}
      />
    </div>
  );
}
