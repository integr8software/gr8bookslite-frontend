"use client";

import { Suspense } from "react";
import { useRouter } from "next/navigation";
import {
	WorkspaceCompanyNotFoundDescription,
	WorkspaceUsersManagementHref,
} from "@gr8books/frontend/platform/constants/workspace/WorkspaceCompanyConstants";
import { useWorkspaceUserActionForm } from "@gr8books/frontend/platform/hooks/workspace/users-management/useWorkspaceUserActionForm";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";
import { WorkspaceUserDrawer } from "@gr8books/frontend/platform/ui/workspace/users-management/WorkspaceUserDrawer";
import { WorkspaceUsersManagementMain } from "@gr8books/frontend/platform/ui/workspace/users-management/WorkspaceUsersManagementMain";

export function WorkspaceUserAction() {
	return (
		<Suspense fallback={null}>
			<WorkspaceUserActionInner />
		</Suspense>
	);
}

function WorkspaceUserActionInner() {
	const router = useRouter();
	const form = useWorkspaceUserActionForm();
	const closeDrawer = () => router.push(WorkspaceUsersManagementHref);

	if (form.mode !== "add" && form.isLoading) {
		return <WorkspaceUsersManagementMain />;
	}

	if (form.mode !== "add" && !form.existingUser) {
		return (
			<>
				<WorkspaceUsersManagementMain />
				<ModuleNotFound
					actionHref={WorkspaceUsersManagementHref}
					actionLabel="Back"
					align="center"
					description={WorkspaceCompanyNotFoundDescription}
					title="User Not Found"
				/>
			</>
		);
	}

	return (
		<>
			<WorkspaceUsersManagementMain />
			<WorkspaceUserDrawer
				isOpen
				mode={form.mode}
				onClose={closeDrawer}
				user={form.existingUser}
			/>
		</>
	);
}
