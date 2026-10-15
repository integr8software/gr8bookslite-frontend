import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterDefaultRoleFormPage } from "@/app/src/platform/master/ui/default-roles/MasterDefaultRoleFormPage";

export const metadata: Metadata = {
	title: `Create Default Role | ${AppName}`,
	description: `Create a default company role record for ${AppName}.`,
};

export default function Page() {
	return <MasterDefaultRoleFormPage mode="add" />;
}
