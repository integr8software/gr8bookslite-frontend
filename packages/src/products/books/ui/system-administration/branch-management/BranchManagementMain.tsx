"use client";

import Link from "next/link";
import { Building2, Plus } from "lucide-react";
import { BranchManagementHref } from "@gr8books/frontend/products/books/constants/system-administration/branch-manager/BranchManagementConstants";
import { useBranchManagementStore } from "@gr8books/frontend/products/books/hooks/system-administration/branch-management/useBranchManagement";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { BranchManagementSpotlightTutorial } from "@gr8books/frontend/products/books/ui/system-administration/branch-management/BranchManagementSpotlightTutorial";
import { BranchManagementTable } from "@gr8books/frontend/products/books/ui/system-administration/branch-management/BranchManagementTable";

export function BranchManagementMain() {
	const branches = useBranchManagementStore((state) => state.branches);
	const deleteBranch = useBranchManagementStore(
		(state) => state.deleteBranch,
	);
	const lastSyncedAt = useBranchManagementStore((state) => state.lastSyncedAt);

	function handleDeleteBranch(branchId: string, branchName: string) {
		if (!window.confirm(`Delete ${branchName}?`)) {
			return;
		}

		deleteBranch(branchId);
	}

	return (
		<section className="grid gap-5">
			<BranchManagementSpotlightTutorial />
			<ModuleHeader
				variant="panel"
				data-spotlight-id="branch-management-header"
				titleAs="h1"
				title="Branch Management"
				description="Maintain company branches and satellite offices used by the main layout switcher."
				eyebrow={
					<>
						<Building2 className="h-3.5 w-3.5" aria-hidden="true" />
						System administration
					</>
				}
				actions={
					<>
						<Link
							href={`${BranchManagementHref}/add`}
							data-spotlight-id="branch-management-add"
							className={moduleHeaderActionClassNames.primary}
						>
							<Plus className="h-4 w-4" aria-hidden="true" />
							Add Branch
						</Link>
					</>
				}
			/>
			<BranchManagementTable
				branches={branches}
				lastSyncedAt={lastSyncedAt}
				onDeleteBranch={handleDeleteBranch}
			/>
		</section>
	);
}
