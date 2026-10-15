import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { WorkspaceUsersManagementMain } from "@/app/src/platform/workspace/ui/users-management/WorkspaceUsersManagementMain";

export const metadata: Metadata = {
	title: `Users Management | ${AppName}`,
	description: `Workspace users management for ${AppName}.`,
};

export default function UsersRolesPage() {
	return <WorkspaceUsersManagementMain />;
}
