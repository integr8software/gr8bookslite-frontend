import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { FieldManagementPage } from "@/app/src/products/accounting/ui/system-administration/field-management/FieldManagementPage";

const PageTitle = "Field Management";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationFieldManagementPage() {
	return <FieldManagementPage />;
}
