import { Landmark, Plus, Upload } from "lucide-react";
import {
  BankAccountsDescription,
  BankAccountsParentLabel,
  BankAccountsTitle,
} from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import type { BankAccountsPermissions } from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function BankAccountsHeader({
  onAdd,
  onImport,
  permissions,
}: {
  onAdd: () => void;
  onImport: () => void;
  permissions: BankAccountsPermissions;
}) {
  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={BankAccountsTitle}
      description={BankAccountsDescription}
      actionsClassName="w-full justify-start sm:ml-auto sm:w-auto sm:justify-end sm:self-start"
      eyebrow={
        <>
          <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
          {BankAccountsParentLabel}
        </>
      }
      actions={
        <>
          {permissions.canImport ? (
            <button type="button" onClick={onImport} className={`${moduleHeaderActionClassNames.secondary} order-2 lg:order-1`}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Import
            </button>
          ) : null}
          {permissions.canCreate ? (
            <button type="button" onClick={onAdd} className={`${moduleHeaderActionClassNames.primary} order-1 lg:order-2`}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Bank Account
            </button>
          ) : null}
        </>
      }
    />
  );
}
