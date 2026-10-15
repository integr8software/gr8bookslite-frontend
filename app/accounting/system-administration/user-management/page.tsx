import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { UserListHref } from "@/app/src/products/accounting/constants/user-management/UserManagementConstants";

const PageTitle = "User Management";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationUserManagementPage() {
  redirect(UserListHref);
}


