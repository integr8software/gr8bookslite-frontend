import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { FieldManagementPage } from "@gr8books/frontend/products/books/ui/system-administration/field-management/FieldManagementPage";

const PageTitle = "Field Management";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationFieldManagementPage() {
	return <FieldManagementPage />;
}
