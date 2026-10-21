import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { BranchManagementActionPage } from "@gr8books/books/ui/system-administration/branch-management/BranchManagementActionPage";

const PageTitle = "Edit Branch Management";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationBranchManagementEditPage() {
	return <BranchManagementActionPage />;
}
