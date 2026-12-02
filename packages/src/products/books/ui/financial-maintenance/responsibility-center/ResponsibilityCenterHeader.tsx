import { Network, Plus, Upload } from "lucide-react";
import {
  ResponsibilityCenterDescription,
  ResponsibilityCenterParentLabel,
  ResponsibilityCenterTitle,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/responsibility-center/ResponsibilityCenterConstants";
import type { ResponsibilityCenterPermissions } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function ResponsibilityCenterHeader({ onAdd, onImport, permissions }: { onAdd: () => void; onImport: () => void; permissions: ResponsibilityCenterPermissions }) {
  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={ResponsibilityCenterTitle}
      description={ResponsibilityCenterDescription}
      actionsClassName="w-full justify-start sm:ml-auto sm:w-auto sm:justify-end sm:self-start"
      eyebrow={
        <>
          <Network className="h-3.5 w-3.5" aria-hidden="true" />
          {ResponsibilityCenterParentLabel}
        </>
      }
      actions={
        permissions.canCreate ? (<>
          <button type="button" onClick={onImport} className={moduleHeaderActionClassNames.secondary}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            Import
          </button>
          <button
            type="button"
            onClick={onAdd}
            data-spotlight-id="maintenance-create-record"
            className={moduleHeaderActionClassNames.primary}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Responsibility Center
          </button></>
        ) : null
      }
    />
  );
}
