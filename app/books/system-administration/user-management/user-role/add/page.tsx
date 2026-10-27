import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { UserRoleFormPage } from "@gr8books/frontend/products/books/ui/system-administration/user-management/user-role/UserRoleFormPage";

const PageTitle = "Add User Type";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationUserRoleAddPage() {
	return <UserRoleFormPage />;
}
