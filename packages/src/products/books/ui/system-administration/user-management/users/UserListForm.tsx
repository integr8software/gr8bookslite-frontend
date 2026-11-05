import type { ChangeEvent, FormEvent } from "react";
import { UserListStatusOptions } from "@gr8books/frontend/products/books/constants/user-management/UserListConstants";
import type { UserFormValues, UserRoleRecord } from "@gr8books/frontend/products/books/data/system-administration/user-management/UserManagementData";
import { DefaultPhilippineContactNumber, PhilippineContactNumberPlaceholder } from "@gr8books/frontend/shared/data/contact/ContactData";
import type { UserFormErrors } from "@gr8books/frontend/products/books/types/user-management/UserManagementTypes";
import { ModuleFormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export function UserListForm({
  errors,
  isReadonly,
  userRoles,
  values,
  onChange,
  onSubmit,
  onUpdateField,
}: {
  errors: UserFormErrors;
  isReadonly: boolean;
  userRoles: UserRoleRecord[];
  values: UserFormValues;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onUpdateField: (field: keyof UserFormValues, value: string) => void;
}) {
  return (
    <form id="users-form" onSubmit={onSubmit} className="grid gap-5">
      <div className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-4 lg:grid-cols-2">
          <ModuleFormField label="Full Name" error={errors.name} required>
            <input name="name" value={values.name} onChange={onChange} readOnly={isReadonly} />
          </ModuleFormField>
          <ModuleFormField label="Email" error={errors.email} required>
            <input
              name="email"
              type="email"
              value={values.email}
              onChange={onChange}
              readOnly={isReadonly}
            />
          </ModuleFormField>
          <ModuleFormField label="Contact No." error={errors.contactNumber} required>
            <input
              name="contactNumber"
              type="tel"
              inputMode="numeric"
              value={values.contactNumber}
              onChange={onChange}
              onFocus={() => {
                if (!values.contactNumber) {
                  onUpdateField("contactNumber", DefaultPhilippineContactNumber);
                }
              }}
              readOnly={isReadonly}
              maxLength={16}
              placeholder={PhilippineContactNumberPlaceholder}
            />
          </ModuleFormField>
          <ModuleFormField label="Status">
            <select name="status" value={values.status} onChange={onChange} disabled={isReadonly}>
              {UserListStatusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </ModuleFormField>
          <ModuleFormField label="User Role">
            <select
              name="userRoleId"
              value={values.userRoleId}
              onChange={onChange}
              disabled={isReadonly}
            >
              {userRoles.map((userRole) => (
                <option key={userRole.id} value={userRole.id}>
                  {userRole.name}
                </option>
              ))}
            </select>
          </ModuleFormField>
        </div>
      </div>
    </form>
  );
}
