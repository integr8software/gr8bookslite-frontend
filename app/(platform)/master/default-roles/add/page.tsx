import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterDefaultRoleFormPage } from "@gr8books/frontend/platform/ui/master/default-roles/MasterDefaultRoleFormPage";

export const metadata: Metadata = {
	title: `Create Default Role | ${AppName}`,
	description: `Create a default company role record for ${AppName}.`,
};

export default function Page() {
	return <MasterDefaultRoleFormPage mode="add" />;
}
