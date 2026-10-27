import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { FormSignatoryMaintenancePage } from "@gr8books/frontend/products/books/ui/system-administration/form-signatory/FormSignatoryMaintenancePage";

const PageTitle = "Form Signatory";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceFormSignatoryPage() {
	return <FormSignatoryMaintenancePage />;
}
