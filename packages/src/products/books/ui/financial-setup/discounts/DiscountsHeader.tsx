import { Percent, Plus, Upload } from "lucide-react";
import {
  DiscountsDescription,
  DiscountsParentLabel,
  DiscountsTitle,
} from "@gr8books/frontend/products/books/constants/financial-setup/discounts/DiscountsConstants";
import type { DiscountsPermissions } from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function DiscountsHeader({
  onAdd,
  onImport,
  permissions,
}: {
  onAdd: () => void;
  onImport: () => void;
  permissions: DiscountsPermissions;
}) {
  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={DiscountsTitle}
      description={DiscountsDescription}
      actionsClassName="w-full justify-start sm:ml-auto sm:w-auto sm:justify-end sm:self-start"
      eyebrow={
        <>
          <Percent className="h-3.5 w-3.5" aria-hidden="true" />
          {DiscountsParentLabel}
        </>
      }
      actions={
        <>
          {permissions.canImport ? (
            <button
              type="button"
              onClick={onImport}
              data-spotlight-id="maintenance-import-records"
              className={`${moduleHeaderActionClassNames.secondary} order-2 lg:order-1`}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Import
            </button>
          ) : null}
          {permissions.canCreate ? (
            <button
              type="button"
              onClick={onAdd}
              data-spotlight-id="maintenance-create-record"
              className={`${moduleHeaderActionClassNames.primary} order-1 lg:order-2`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Discount
            </button>
          ) : null}
        </>
      }
    />
  );
}
