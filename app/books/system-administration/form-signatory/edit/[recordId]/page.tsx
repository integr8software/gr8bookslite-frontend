import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { FormSignatoryMaintenancePage } from "@/app/src/products/books/ui/system-administration/form-signatory/FormSignatoryMaintenancePage";

const PageTitle = "Edit Form Signatory";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function EditMaintenanceFormSignatoryPage() {
	return <FormSignatoryMaintenancePage />;
}
