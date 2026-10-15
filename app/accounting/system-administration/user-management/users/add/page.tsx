import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { UserListFormPage } from "@/app/src/products/accounting/ui/system-administration/user-management/users/UserListFormPage";

const PageTitle = "Add User";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationUserListAddPage() {
  return <UserListFormPage />;
}
