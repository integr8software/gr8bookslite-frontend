"use client";

import Link from "next/link";
import { Edit3, Eye, RefreshCw, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import type { Row } from "@tanstack/react-table";
import {
	getMasterDefaultRoleEditHref,
	getMasterDefaultRoleViewHref,
} from "@gr8books/frontend/platform/constants/master/default-roles/MasterDefaultRoleConstants";
import type { MasterDefaultRoleRecord } from "@gr8books/frontend/platform/types/master/default-roles/MasterDefaultRoleTypes";
import {
	MasterDefaultRoleApplicabilityBadge,
	MasterDefaultRoleCompaniesDisplay,
	MasterDefaultRoleStatusBadge,
} from "@gr8books/frontend/platform/ui/master/default-roles/MasterDefaultRoleBadges";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";

export type MasterDefaultRoleTableRowProps = {
	onDelete?: (record: MasterDefaultRoleRecord) => void;
	onSyncToCompanies?: (record: MasterDefaultRoleRecord) => void;
	onToggleStatus: (record: MasterDefaultRoleRecord) => void;
	row: Row<MasterDefaultRoleRecord>;
};

export function MasterDefaultRoleTableRow({
	onDelete,
	onSyncToCompanies,
	onToggleStatus,
	row,
}: MasterDefaultRoleTableRowProps) {
	return (
		<tr className="module-table-row">
			{row.getVisibleCells().map((cell) => (
				<td
					key={cell.id}
					className={`module-table-cell ${
						isCenteredColumn(cell.column.id) ? "text-center" : "text-left"
					}`}
				>
					<MasterDefaultRoleCellContent
						columnId={cell.column.id}
						record={row.original}
						onDelete={onDelete}
						onSyncToCompanies={onSyncToCompanies}
						onToggleStatus={onToggleStatus}
					/>
				</td>
			))}
		</tr>
	);
}

function isCenteredColumn(columnId: string): boolean {
	return ["actions", "applicability", "modules", "status"].includes(columnId);
}

function MasterDefaultRoleCellContent({
	columnId,
	onDelete,
	onSyncToCompanies,
	onToggleStatus,
	record,
}: {
	columnId: string;
	onDelete?: (record: MasterDefaultRoleRecord) => void;
	onSyncToCompanies?: (record: MasterDefaultRoleRecord) => void;
	onToggleStatus: (record: MasterDefaultRoleRecord) => void;
	record: MasterDefaultRoleRecord;
}) {
	const viewHref = getMasterDefaultRoleViewHref(record.id);
	const editHref = getMasterDefaultRoleEditHref(record.id);

	switch (columnId) {
		case "name":
			return (
				<div className="min-w-0">
					<Link
						href={editHref}
						className="block max-w-full truncate text-sm font-semibold text-darknavy transition hover:text-skyblue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/20"
					>
						{record.name}
					</Link>
					{record.description ? (
						<p className="line-clamp-1 text-xs text-darknavy/50">
							{record.description}
						</p>
					) : null}
				</div>
			);

		case "systems": {
			const count = record.systemNames.length;
			if (count === 0) {
				return <span className="text-xs text-darknavy/40">—</span>;
			}
			if (count === 1) {
				return (
					<span className="text-sm font-medium text-darknavy">
						{record.systemNames[0]}
					</span>
				);
			}
			const firstSystem = record.systemNames[0];
			const remaining = count - 1;

			return (
				<div
					className="inline-flex items-center gap-1.5 text-sm font-medium text-darknavy"
					title={record.systemNames.join(", ")}
				>
					<span className="max-w-[10rem] truncate">{firstSystem}</span>
					<span className="rounded bg-skyblue/15 px-1.5 py-0.5 text-xs font-bold text-darknavy">
						+{remaining}
					</span>
				</div>
			);
		}

		case "modules":
			return (
				<span className="inline-flex items-center rounded-md bg-darknavy/6 px-2.5 py-1 text-xs font-bold whitespace-nowrap text-darknavy">
					{record.moduleCount} modules
				</span>
			);

		case "applicability":
			return (
				<MasterDefaultRoleApplicabilityBadge
					applicability={record.applicability}
				/>
			);

		case "companies":
			return (
				<MasterDefaultRoleCompaniesDisplay
					applicability={record.applicability}
					selectedCompanyNames={record.selectedCompanyNames}
				/>
			);

		case "status":
			return <MasterDefaultRoleStatusBadge status={record.status} />;

		case "actions": {
			const isCurrentlyActive = record.status === "ACTIVE";
			const StatusIcon = isCurrentlyActive ? ToggleLeft : ToggleRight;

			return (
				<div className="flex justify-center">
					<ModuleActionMenu
						label={`Open actions for ${record.name}`}
						items={[
							{
								type: "link",
								label: "View",
								href: viewHref,
								icon: Eye,
							},
							{
								type: "link",
								label: "Edit",
								href: editHref,
								icon: Edit3,
							},
							{
								type: "button",
								label: "Sync to Companies",
								icon: RefreshCw,
								tone: "primary",
								onSelect: () => onSyncToCompanies?.(record),
							},
							{
								type: "button",
								label: isCurrentlyActive ? "Deactivate" : "Activate",
								icon: StatusIcon,
								tone: isCurrentlyActive ? "danger" : "primary",
								onSelect: () => onToggleStatus(record),
							},
							{
								type: "button",
								label: "Delete",
								icon: Trash2,
								tone: "danger",
								onSelect: () => onDelete?.(record),
							},
						]}
					/>
				</div>
			);
		}

		default:
			return null;
	}
}
