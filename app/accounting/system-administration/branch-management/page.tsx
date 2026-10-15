import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { BranchManagementMain } from "@/app/src/products/accounting/ui/system-administration/branch-management/BranchManagementMain";

const PageTitle = "Branch Management";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationBranchManagementPage() {
	return <BranchManagementMain />;
}
