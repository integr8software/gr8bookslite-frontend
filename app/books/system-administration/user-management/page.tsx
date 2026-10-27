import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { UserListHref } from "@gr8books/frontend/products/books/constants/user-management/UserManagementConstants";

const PageTitle = "User Management";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationUserManagementPage() {
  redirect(UserListHref);
}


