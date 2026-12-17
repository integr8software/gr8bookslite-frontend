"use client";

import { Plus, RotateCcw, Upload } from "lucide-react";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function ChartOfAccountsHeader({ onAddAccount, onImport, onRestore, canCreate, canImport, canRestore }: { onAddAccount: () => void; onImport: () => void; onRestore: () => void; canCreate: boolean; canImport: boolean; canRestore: boolean }) {
  return (
    <ModuleHeader
      variant="plain"
      data-spotlight-id="chart-of-accounts-header"
      titleAs="h1"
      title="Chart of Accounts"
      description="Manage all company accounts and financial statement mapping."
      actions={
        canCreate || canImport || canRestore ? (
          <div className="flex flex-wrap gap-2">
            {canRestore && <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onRestore}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Restore previous chart
            </button>}
            {canImport && <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onImport}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Import Accounts
            </button>}
            {canCreate && <button
              type="button"
              className={moduleHeaderActionClassNames.primary}
              onClick={onAddAccount}
              data-spotlight-id="charts-of-accounts-add-account"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Account
            </button>}
          </div>
        ) : null
      }
    />
  );
}
