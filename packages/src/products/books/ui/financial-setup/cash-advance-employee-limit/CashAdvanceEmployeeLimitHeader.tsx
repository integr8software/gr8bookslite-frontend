import { Plus, Upload } from "lucide-react";
import { ModuleTableSyncStatus } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableSyncStatus";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function CashAdvanceEmployeeLimitHeader({
  embedded,
  canEdit,
  canAdd,
  onAdd,
  onImport,
  isSyncing = false,
  lastSyncedAt = null,
}: {
  embedded: boolean;
  isSyncing?: boolean;
  lastSyncedAt?: number | null;
  canEdit: boolean;
  canAdd: boolean;
  onAdd: () => void;
  onImport: () => void;
}) {
  const actions = (
    <div className="flex flex-wrap gap-2">
      {canEdit && (
        <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onImport}>
          <Upload className="h-4 w-4" aria-hidden="true" />
          Import
        </button>
      )}
      {canAdd && (
        <button type="button" className={moduleHeaderActionClassNames.primary} onClick={onAdd}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Cash Advance Limit
        </button>
      )}
    </div>
  );
  return embedded ? (
    <div className="grid gap-3 sm:flex sm:items-start sm:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="font-semibold">Employee Cash Advance Limits</h3>
          <ModuleTableSyncStatus inline isSyncing={isSyncing} lastSyncedAt={lastSyncedAt} showDate timestampLabel="Last fetched" />
        </div>
        <p className="text-sm text-darknavy/60">Used when the limit source is Employee.</p>
      </div>
      <div className="shrink-0">{actions}</div>
    </div>
  ) : (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title="Employee Cash Advance Limit"
      description="Maintain company-wide Cash Advance limits for active employees."
      eyebrow="Financial Setup"
      actions={actions}
    />
  );
}
