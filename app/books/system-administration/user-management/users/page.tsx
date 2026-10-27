import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { UserListPage } from "@gr8books/frontend/products/books/ui/system-administration/user-management/users/UserListPage";

const PageTitle = "Users";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationUserListPage() {
  return <UserListPage />;
}
