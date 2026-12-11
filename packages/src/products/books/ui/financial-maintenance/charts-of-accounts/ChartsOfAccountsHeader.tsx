"use client";

import { Plus, Upload } from "lucide-react";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function ChartsOfAccountsHeader({ onAddAccount, onImport, canCreate }: { onAddAccount: () => void; onImport: () => void; canCreate: boolean }) {
  return (
    <ModuleHeader
      variant="plain"
      data-spotlight-id="charts-of-accounts-header"
      titleAs="h1"
      title="Chart of Accounts"
      description="Manage all company accounts and financial statement mapping."
      actions={
        canCreate ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onImport}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Import Accounts
            </button>
            <button
              type="button"
              className={moduleHeaderActionClassNames.primary}
              onClick={onAddAccount}
              data-spotlight-id="charts-of-accounts-add-account"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Account
            </button>
          </div>
        ) : null
      }
    />
  );
}
