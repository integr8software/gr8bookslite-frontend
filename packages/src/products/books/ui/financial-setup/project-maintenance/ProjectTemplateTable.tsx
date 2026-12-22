"use client";

import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { ProjectTemplateTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectTemplateConstants";
import { useProjectTemplateTable } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectTemplateTable";
import type { ProjectTemplate } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectTemplateTypes";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleTableResetButton, ModuleTableSearch, ModuleTableToolbar } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

export function ProjectTemplateTable({
  canUpdate,
  isLoading,
  isRefreshing,
  lastSyncedAt,
  query,
  templates,
  onDelete,
  onEdit,
  onQueryChange,
  onRefresh,
}: {
  canUpdate: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt?: number;
  query: string;
  templates: ProjectTemplate[];
  onDelete: (template: ProjectTemplate) => void;
  onEdit: (template: ProjectTemplate) => void;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
}) {
  const table = useProjectTemplateTable(templates, canUpdate);

  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        density="compact"
        variant="embedded"
        emptyDescription={query.trim() ? "Try a different search." : "Add or upload a template to reuse its details in new projects."}
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No Project Templates Found"
        isLoading={isLoading}
        isSyncing={isRefreshing}
        lastSyncedAt={lastSyncedAt}
        minWidthClassName="min-w-[70rem] table-fixed"
        paginationStorageKey={ProjectTemplateTablePaginationStorageKey}
        table={table}
        tableTitle="Project Templates"
        toolbar={
          <ModuleTableToolbar className="min-w-0 !grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none">
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
              <ModuleTableSearch label="Search templates" value={query} onChange={onQueryChange} placeholder="Search Templates" />
              <ModuleTableResetButton className="px-3" isRefreshing={isRefreshing} onClick={onRefresh}>
                <span className="sr-only">Refresh</span>
              </ModuleTableResetButton>
            </div>
          </ModuleTableToolbar>
        }
        renderRow={(row) => (
          <tr key={row.id} className="module-table-row">
            {row.getVisibleCells().map((cell) => (
              <td
                key={cell.id}
                className={`px-4 py-4 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta) ?? "text-left"}`}
              >
                {renderCell(cell.column.id, row.original, onEdit, onDelete)}
              </td>
            ))}
          </tr>
        )}
      />
    </div>
  );
}

function renderCell(
  columnId: string,
  template: ProjectTemplate,
  onEdit: (template: ProjectTemplate) => void,
  onDelete: (template: ProjectTemplate) => void,
): ReactNode {
  switch (columnId) {
    case "templateName":
      return <TruncatedText className="font-semibold" value={template.templateName} />;
    case "projectName":
      return <TruncatedText value={template.projectName} />;
    case "projectBudget":
      return template.projectBudget === null ? "" : formatCurrency(template.projectBudget);
    case "address":
      return <TruncatedText value={template.address} />;
    case "description":
      return <TruncatedText value={template.description} />;
    case "status":
      return <ModuleStatusBadge status={template.status} />;
    case "actions":
      return (
        <ModuleTableActions className="w-full !justify-center">
          <ModuleTableActionButton variant="edit" onClick={() => onEdit(template)} label={`Edit ${template.templateName}`} />
          <ModuleTableActionButton variant="delete" onClick={() => onDelete(template)} label={`Delete ${template.templateName}`} />
        </ModuleTableActions>
      );
    default:
      return null;
  }
}

function TruncatedText({ className = "", value }: { className?: string; value: string }) {
  return (
    <span className={`block truncate ${className}`} title={value}>
      {value}
    </span>
  );
}
