import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ManagementMain } from "@/app/src/products/accounting/ui/dashboard/Main";

const PageTitle = "Dashboard";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `Customizable dashboard workspace for ${AppName}.`,
};

export default function DashboardPage() {
	return <ManagementMain />;
}
