import { Plus, Upload } from "lucide-react";
import { ModuleTableSyncStatus } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableSyncStatus";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function CashAdvanceTypeHeader({
  embedded,
  canEdit,
  onAdd,
  onImport,
  isSyncing = false,
  lastSyncedAt = null,
}: {
  embedded: boolean;
  isSyncing?: boolean;
  lastSyncedAt?: number | null;
  canEdit: boolean;
  onAdd: () => void;
  onImport: () => void;
}) {
  const actions = canEdit ? (
    <>
      <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onImport}>
        <Upload className="h-4 w-4" aria-hidden="true" />
        Import
      </button>
      <button type="button" className={moduleHeaderActionClassNames.primary} onClick={onAdd}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        {embedded ? "Add CA Type" : "Add Cash Advance Type"}
      </button>
    </>
  ) : undefined;

  return embedded ? (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="font-semibold">CA Type Maintenance</h3>
          <ModuleTableSyncStatus inline isSyncing={isSyncing} lastSyncedAt={lastSyncedAt} showDate timestampLabel="Last fetched" />
        </div>
        <p className="text-sm text-darknavy/60">Company-wide types, limits, due date basis, and liquidation terms.</p>
      </div>
      <div className="flex flex-wrap gap-2">{actions}</div>
    </div>
  ) : (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title="Cash Advance Type Maintenance"
      description="Maintain company-wide types, limits, and liquidation terms."
      eyebrow="Financial Maintenance"
      actions={actions}
    />
  );
}
