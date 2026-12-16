"use client";

import Link from "next/link";
import { Check, CircleOff, Layers3, Plus, UserCog } from "lucide-react";
import { MasterDefaultRoleAddHref } from "@gr8books/frontend/platform/constants/master/default-roles/MasterDefaultRoleConstants";
import { useMasterDefaultRoleListPage } from "@gr8books/frontend/platform/hooks/master/default-roles/useMasterDefaultRoleListPage";
import { MasterDefaultRoleTable } from "@gr8books/frontend/platform/ui/master/default-roles/MasterDefaultRoleTable";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function MasterDefaultRoleListPage() {
	const listPage = useMasterDefaultRoleListPage();

	const syncDescription =
		listPage.syncingRecord?.applicability === "SELECTED"
			? `This will synchronize permissions for "${listPage.syncingRecord?.name}" to the ${listPage.syncingRecord?.selectedCompanyNames?.length || listPage.syncingRecord?.selectedCompanyIds?.length || 0} selected companies. Existing role assignments in those companies will be updated to match.`
			: listPage.syncingRecord?.applicability === "NEW_ONLY"
				? `This role is configured for "New Companies Only". Force-syncing will propagate its permissions to all existing active companies. Are you sure you want to proceed?`
				: `This will synchronize permissions for "${listPage.syncingRecord?.name}" across all active companies currently subscribed to its systems. Existing role assignments in those companies will be updated to match.`;

	return (
		<section className="grid gap-3">
			<ModuleHeader
				variant="card"
				titleAs="h1"
				eyebrow="Master"
				title="Default Roles"
				description="Manage default company roles, module access, and company applicability."
				actions={
					<Link
						href={MasterDefaultRoleAddHref}
						className={moduleHeaderActionClassNames.primary}
					>
						<Plus className="h-4 w-4" aria-hidden="true" />
						Create Default Role
					</Link>
				}
			/>

			<MasterDefaultRoleSummaryCards
				isLoading={listPage.isLoading}
				summary={listPage.summary}
			/>

			<MasterDefaultRoleTable {...listPage} />

			<AppDialog
				isOpen={Boolean(listPage.syncingRecord)}
				title={`Sync "${listPage.syncingRecord?.name}" to Companies?`}
				description={syncDescription}
				confirmLabel="Sync to Companies"
				pendingLabel="Syncing to companies..."
				tone="info"
				iconTone="info"
				isPending={listPage.isSyncPending}
				onCancel={() => listPage.setSyncingRecord(null)}
				onConfirm={listPage.handleConfirmSync}
			/>

			<AppDialog
				isOpen={Boolean(listPage.deletingRecord)}
				title={`Delete "${listPage.deletingRecord?.name}"?`}
				description="This deletes the default role and deactivates it in every company that has it. Users who already have the role keep it, but it can no longer be assigned to anyone."
				confirmLabel="Delete Role"
				pendingLabel="Deleting role..."
				tone="danger"
				isPending={listPage.isDeletePending}
				onCancel={() => listPage.setDeletingRecord(null)}
				onConfirm={listPage.handleConfirmDelete}
			/>
		</section>
	);
}

function MasterDefaultRoleSummaryCards({
	isLoading,
	summary,
}: {
	isLoading: boolean;
	summary: {
		activeRoles: number;
		inactiveRoles: number;
		systemsCovered: number;
		totalRoles: number;
	};
}) {
	const metrics = [
		{
			icon: UserCog,
			label: "Total Default Roles",
			tone: "bg-skyblue/12 text-darknavy",
			value: summary.totalRoles,
		},
		{
			icon: Check,
			label: "Active Roles",
			tone: "bg-citron/35 text-darknavy",
			value: summary.activeRoles,
		},
		{
			icon: CircleOff,
			label: "Inactive Roles",
			tone: "bg-coralpink/12 text-coralpink",
			value: summary.inactiveRoles,
		},
		{
			icon: Layers3,
			label: "Systems Covered",
			tone: "bg-skyblue/12 text-darknavy",
			value: summary.systemsCovered,
		},
	];

	return (
		<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
			{metrics.map((metric) => {
				const Icon = metric.icon;

				return (
					<article
						key={metric.label}
						className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-xs transition"
					>
						<div className="flex items-center justify-between gap-3">
							<p className="text-sm font-medium text-darknavy/60">
								{metric.label}
							</p>
							<span
								className={`grid h-8 w-8 place-items-center rounded-md ${metric.tone}`}
							>
								<Icon className="h-4 w-4" aria-hidden="true" />
							</span>
						</div>
						<p className="mt-3 text-2xl font-bold tracking-tight text-darknavy">
							{isLoading ? "—" : metric.value}
						</p>
					</article>
				);
			})}
		</div>
	);
}
