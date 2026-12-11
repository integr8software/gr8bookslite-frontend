import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { UserRolePage } from "@gr8books/frontend/products/books/ui/system-administration/user-management/user-role/UserRolePage";

const PageTitle = "User Roles";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationUserRolePage() {
	return <UserRolePage />;
}
