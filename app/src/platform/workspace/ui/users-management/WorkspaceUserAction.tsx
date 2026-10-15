"use client";

import { Suspense } from "react";
import { useRouter } from "next/navigation";
import {
	WorkspaceCompanyNotFoundDescription,
	WorkspaceUsersManagementHref,
} from "@/app/src/platform/workspace/constants/WorkspaceCompanyConstants";
import { useWorkspaceUserActionForm } from "@/app/src/platform/workspace/hooks/users-management/useWorkspaceUserActionForm";
import { ModuleNotFound } from "@/app/src/shared/ui/modules/screen-elements/ModuleNotFound";
import { WorkspaceUserDrawer } from "@/app/src/platform/workspace/ui/users-management/WorkspaceUserDrawer";
import { WorkspaceUsersManagementMain } from "@/app/src/platform/workspace/ui/users-management/WorkspaceUsersManagementMain";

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
