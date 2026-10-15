import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { FormSignatoryMaintenancePage } from "@/app/src/products/accounting/ui/system-administration/form-signatory/FormSignatoryMaintenancePage";

const PageTitle = "Add Form Signatory";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function AddMaintenanceFormSignatoryPage() {
	return <FormSignatoryMaintenancePage />;
}
