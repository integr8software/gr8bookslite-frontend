import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { UserListPage } from "@/app/src/products/accounting/ui/system-administration/user-management/users/UserListPage";

const PageTitle = "Users";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationUserListPage() {
  return <UserListPage />;
}
