import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ManagementMain } from "@gr8books/frontend/products/books/ui/dashboard/Main";

const PageTitle = "Dashboard";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `Customizable dashboard workspace for ${AppName}.`,
};

export default function DashboardPage() {
	return <ManagementMain />;
}
