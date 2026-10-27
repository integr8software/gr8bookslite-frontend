import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { UserListFormPage } from "@gr8books/frontend/products/books/ui/system-administration/user-management/users/UserListFormPage";

const PageTitle = "Edit User";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationUserListEditPage() {
  return <UserListFormPage />;
}
