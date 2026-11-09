import type { UserRoleRecord } from "@gr8books/frontend/products/books/data/system-administration/user-management/user-role/UserRoleData";
import { UserRoleRecordActions } from "@gr8books/frontend/products/books/ui/system-administration/user-management/user-role/UserRoleRecordActions";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";

export function UserRoleTableRow({ baseHref, role, onStatusChange }: {
  baseHref: string;
  role: UserRoleRecord;
  onStatusChange: (role: UserRoleRecord) => void;
}) {
  return <tr className="module-table-row">
    <td className="px-4 py-3 text-sm font-semibold text-darknavy">{role.name}</td>
    <td className="px-4 py-3 text-sm text-darknavy/70">{role.description || "No description set"}</td>
    <td className="px-4 py-3 text-center text-sm tabular-nums text-darknavy">{role.accessRoles.length}</td>
    <td className="px-4 py-3 text-center text-sm text-darknavy"><ModuleStatusBadge status={role.status} /></td>
    <td className="px-4 py-3 text-center" data-spotlight-id="user-role-actions">
      <UserRoleRecordActions baseHref={baseHref} id={role.id} name={role.name} status={role.status} onStatusChange={() => onStatusChange(role)} />
    </td>
  </tr>;
}
