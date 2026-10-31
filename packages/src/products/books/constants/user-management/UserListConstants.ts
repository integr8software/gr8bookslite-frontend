export const UserListHref = "/books/system-administration/user-management/users";

export const UserListStatusOptions = ["Active", "Pending", "Inactive"] as const;

export const UserListTablePaginationStorageKey =
  "system-administration-users";

export const UserListTableColumns = [
  { key: "name", label: "Full Name", className: "w-[27%]" },
  { key: "email", label: "Email", className: "w-[39%]" },
  { key: "userRole", label: "User Role", className: "w-[22%]" },
  { key: "status", label: "Status", className: "w-[12%]" },
] as const;
