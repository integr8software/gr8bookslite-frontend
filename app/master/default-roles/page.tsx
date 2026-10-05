import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { MasterDefaultRoleListPage } from "@/app/src/ui/master/default-roles/MasterDefaultRoleListPage";

export const metadata: Metadata = {
	title: `Default Roles | ${AppName}`,
	description: `Manage default company roles, module access, and company applicability for ${AppName}.`,
};

export default function Page() {
	return <MasterDefaultRoleListPage />;
}
