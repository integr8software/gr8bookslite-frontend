import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BranchManagementActionPage } from "@gr8books/frontend/products/books/ui/system-administration/branch-management/BranchManagementActionPage";

const PageTitle = "View Branch Management";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationBranchManagementViewPage() {
	return <BranchManagementActionPage />;
}
