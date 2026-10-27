import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { WorkspaceUsersManagementMain } from "@gr8books/frontend/platform/ui/workspace/users-management/WorkspaceUsersManagementMain";

export const metadata: Metadata = {
	title: `Users Management | ${AppName}`,
	description: `Workspace users management for ${AppName}.`,
};

export default function UsersRolesPage() {
	return <WorkspaceUsersManagementMain />;
}
