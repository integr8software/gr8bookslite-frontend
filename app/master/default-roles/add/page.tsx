import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { MasterDefaultRoleFormPage } from "@/app/src/ui/master/default-roles/MasterDefaultRoleFormPage";

export const metadata: Metadata = {
	title: `Create Default Role | ${AppName}`,
	description: `Create a default company role record for ${AppName}.`,
};

export default function Page() {
	return <MasterDefaultRoleFormPage mode="add" />;
}
