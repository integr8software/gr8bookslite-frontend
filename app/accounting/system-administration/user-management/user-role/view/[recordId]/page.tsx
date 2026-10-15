import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { UserRoleFormPage } from "@/app/src/products/accounting/ui/system-administration/user-management/user-role/UserRoleFormPage";

const PageTitle = "View User Type";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationUserRoleViewPage() {
	return <UserRoleFormPage />;
}
