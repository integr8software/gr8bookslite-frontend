import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterDefaultRoleListPage } from "@gr8books/frontend/platform/ui/master/default-roles/MasterDefaultRoleListPage";

export const metadata: Metadata = {
	title: `Default Roles | ${AppName}`,
	description: `Manage default company roles, module access, and company applicability for ${AppName}.`,
};

export default function Page() {
	return <MasterDefaultRoleListPage />;
}
