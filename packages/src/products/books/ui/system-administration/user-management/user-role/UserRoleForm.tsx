import type { FormEvent, ReactNode } from "react";
import type {
  UserAccessRoleOption,
  UserRoleFormValues,
} from "@gr8books/frontend/products/books/data/system-administration/user-management/user-role/UserRoleData";
import type { UserRoleFormErrors } from "@gr8books/frontend/products/books/types/user-management/UserManagementTypes";
import { UserRolePermissionsPanel } from "@gr8books/frontend/products/books/ui/system-administration/user-management/user-role/UserRolePermissionsPanel";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";

export function UserRoleForm({
  errors,
  isReadonly,
  permissionCatalog,
  values,
  onSubmit,
  onUpdateAccessRoles,
  onUpdateField,
}: {
  errors: UserRoleFormErrors;
  isReadonly: boolean;
  permissionCatalog: UserAccessRoleOption[];
  values: UserRoleFormValues;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onUpdateAccessRoles: (accessRoles: string[]) => void;
  onUpdateField: (field: keyof UserRoleFormValues, value: string | string[]) => void;
}) {
  return (
    <form id="user-role-form" onSubmit={onSubmit} className="grid min-w-0 gap-3">
      <div className="min-w-0 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm">
        <div className="grid min-w-0 gap-3">
          <div className="grid min-w-0 gap-1 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-start sm:gap-2 lg:grid-cols-[8rem_minmax(0,3fr)_minmax(12rem,1fr)]">
            <label htmlFor="user-role-name" className="pt-1.5 text-sm font-semibold text-darknavy">
              Role Name
              <ModuleFieldRequiredMark className="text-coralpink" fallbackRequired label="Role Name" leadingSpace />
            </label>
            <div className="min-w-0">
              <input
                id="user-role-name"
                value={values.name}
                onChange={(event) => onUpdateField("name", event.target.value)}
                readOnly={isReadonly}
                className={fieldClassName}
              />
              {errors.name ? <span className="mt-1 block text-xs font-medium text-coralpink">{errors.name}</span> : null}
            </div>
            <div className="flex min-w-0 items-start gap-2 sm:col-start-2 lg:col-auto">
              <label htmlFor="user-role-status" className="shrink-0 pt-1.5 text-sm font-semibold text-darknavy">Status</label>
              <select
                id="user-role-status"
                value={values.status}
                onChange={(event) => onUpdateField("status", event.target.value)}
                disabled={isReadonly}
                className={fieldClassName}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <UserRoleFieldRow controlId="user-role-description" label="Description">
            <textarea
              id="user-role-description"
              value={values.description}
              onChange={(event) => onUpdateField("description", event.target.value)}
              readOnly={isReadonly}
              rows={2}
              className={`${fieldClassName} min-h-20 resize-y py-2`}
            />
          </UserRoleFieldRow>
          <div>
            <UserRolePermissionsPanel
              error={errors.accessRoles}
              isReadonly={isReadonly}
              permissionCatalog={permissionCatalog}
              values={values.accessRoles}
              onUpdateAccessRoles={onUpdateAccessRoles}
            />
          </div>
        </div>
      </div>
    </form>
  );
}

function UserRoleFieldRow({ children, controlId, error, label, required }: {
  children: ReactNode;
  controlId: string;
  error?: string;
  label: string;
  required?: boolean;
}) {
  return (
    <div className="grid min-w-0 gap-1 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-start sm:gap-2">
      <label htmlFor={controlId} className="pt-1.5 text-sm font-semibold text-darknavy">
        {label}
        <ModuleFieldRequiredMark className="text-coralpink" fallbackRequired={required} label={label} leadingSpace />
      </label>
      <div className="min-w-0">
        {children}
        {error ? <span className="mt-1 block text-xs font-medium text-coralpink">{error}</span> : null}
      </div>
    </div>
  );
}

const fieldClassName = "h-8 w-full min-w-0 rounded-none border border-darknavy/15 bg-white px-3 text-sm text-darknavy outline-none transition focus:border-skyblue/45 focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-offwhite/65 read-only:bg-offwhite/65";
