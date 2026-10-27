import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BranchManagementMain } from "@gr8books/frontend/products/books/ui/system-administration/branch-management/BranchManagementMain";

const PageTitle = "Branch Management";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationBranchManagementPage() {
	return <BranchManagementMain />;
}
