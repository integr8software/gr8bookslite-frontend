"use client";

import { Undo2 } from "lucide-react";
import { WorkspaceReturnAndRefundPaginationStorageKey } from "@gr8books/frontend/platform/constants/workspace/return-and-refund/WorkspaceReturnAndRefundConstants";
import type { useWorkspaceReturnAndRefundPage } from "@gr8books/frontend/platform/hooks/workspace/return-and-refund/useWorkspaceReturnAndRefundPage";
import type { WorkspaceReturnRequestRecord } from "@gr8books/frontend/platform/types/workspace/return-and-refund/WorkspaceReturnAndRefundTypes";
import { WorkspaceReturnRequestTableRow } from "@gr8books/frontend/platform/ui/workspace/return-and-refund/WorkspaceReturnRequestTableRow";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";

type WorkspaceReturnRequestTableProps = Pick<ReturnType<typeof useWorkspaceReturnAndRefundPage>, "requestCancel" | "table">;

export function WorkspaceReturnRequestTable({ requestCancel, table }: WorkspaceReturnRequestTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm shadow-darknavy/5">
      <ModuleTable<WorkspaceReturnRequestRecord>
        variant="embedded"
        emptyDescription="Return requests you submit will appear here."
        emptyIcon={<Undo2 className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No return requests yet"
        minWidthClassName="min-w-[96rem]"
        paginationStorageKey={WorkspaceReturnAndRefundPaginationStorageKey}
        table={table}
        renderRow={(row) => <WorkspaceReturnRequestTableRow key={row.id} record={row.original} onCancel={requestCancel} />}
      />
    </div>
  );
}
