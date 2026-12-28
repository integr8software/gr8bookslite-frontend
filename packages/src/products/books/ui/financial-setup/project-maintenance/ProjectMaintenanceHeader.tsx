import { Folder, Plus, Upload } from "lucide-react";
import {
  ProjectMaintenanceDescription,
  ProjectMaintenanceParentLabel,
  ProjectMaintenanceTitle,
} from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectMaintenanceConstants";
import type { ProjectMaintenancePermissions } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function ProjectMaintenanceHeader({
  addLabel = "New Project",
  importLabel = "Import",
  onAdd,
  onImport,
  permissions,
}: {
  addLabel?: string;
  importLabel?: string;
  onAdd: () => void;
  onImport: () => void;
  permissions: ProjectMaintenancePermissions;
}) {
  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={ProjectMaintenanceTitle}
      description={ProjectMaintenanceDescription}
      actionsClassName="w-full justify-start sm:ml-auto sm:w-auto sm:justify-end sm:self-start"
      eyebrow={
        <>
          <Folder className="h-3.5 w-3.5" aria-hidden="true" />
          {ProjectMaintenanceParentLabel}
        </>
      }
      actions={
        <>
          {permissions.canCreate && permissions.canImport ? (
            <button type="button" onClick={onImport} className={moduleHeaderActionClassNames.secondary}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              {importLabel}
            </button>
          ) : null}
          {permissions.canCreate ? (
            <button
              type="button"
              onClick={onAdd}
              data-spotlight-id="maintenance-create-record"
              className={moduleHeaderActionClassNames.primary}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {addLabel}
            </button>
          ) : null}
        </>
      }
    />
  );
}
