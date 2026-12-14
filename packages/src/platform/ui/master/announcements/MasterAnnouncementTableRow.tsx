"use client";

import Link from "next/link";
import { Edit3, Eye, Trash2 } from "lucide-react";
import type { Row } from "@tanstack/react-table";
import {
	getMasterAnnouncementEditHref,
	getMasterAnnouncementViewHref,
} from "@gr8books/frontend/platform/constants/master/announcements/MasterAnnouncementConstants";
import {
	formatMasterAnnouncementDateTime,
	getMasterAnnouncementAudienceSummary,
} from "@gr8books/frontend/platform/data/master/announcements/MasterAnnouncementData";
import type { MasterAnnouncementRecord } from "@gr8books/frontend/platform/types/master/announcements/MasterAnnouncementTypes";
import {
	MasterAnnouncementSeverityBadge,
	MasterAnnouncementStateBadge,
} from "@gr8books/frontend/platform/ui/master/announcements/MasterAnnouncementBadges";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";

type MasterAnnouncementTableRowProps = {
	row: Row<MasterAnnouncementRecord>;
	onDeleteRecord: (record: MasterAnnouncementRecord) => void;
};

export function MasterAnnouncementTableRow({ onDeleteRecord, row }: MasterAnnouncementTableRowProps) {
	return (
		<tr className="module-table-row">
			{row.getVisibleCells().map((cell) => (
				<td
					key={cell.id}
					className={`module-table-cell ${
						["actions", "severity", "state"].includes(cell.column.id) ? "text-center" : "text-left"
					}`}
				>
					<MasterAnnouncementCellContent columnId={cell.column.id} record={row.original} onDeleteRecord={onDeleteRecord} />
				</td>
			))}
		</tr>
	);
}

function MasterAnnouncementCellContent({
	columnId,
	onDeleteRecord,
	record,
}: {
	columnId: string;
	onDeleteRecord: (record: MasterAnnouncementRecord) => void;
	record: MasterAnnouncementRecord;
}) {
	switch (columnId) {
		case "title":
			return (
				<div className="min-w-0">
					<Link
						href={getMasterAnnouncementEditHref(record.id)}
						className="block max-w-full truncate text-sm font-semibold text-darknavy transition hover:text-skyblue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/20"
					>
						{record.title}
					</Link>
					<p className="line-clamp-1 text-xs text-darknavy/50">{record.body}</p>
				</div>
			);
		case "severity":
			return <MasterAnnouncementSeverityBadge severity={record.severity} />;
		case "audience":
			return <span className="text-sm text-darknavy">{getMasterAnnouncementAudienceSummary(record)}</span>;
		case "state":
			return <MasterAnnouncementStateBadge state={record.state} />;
		case "publishAt":
			return <span className="text-sm text-darknavy">{formatMasterAnnouncementDateTime(record.publishAt)}</span>;
		case "expiresAt":
			return <span className="text-sm text-darknavy">{formatMasterAnnouncementDateTime(record.expiresAt)}</span>;
		case "actions":
			return (
				<div className="flex justify-center">
					<ModuleActionMenu
						label={`Open actions for ${record.title}`}
						items={[
							{ type: "link", label: "View", href: getMasterAnnouncementViewHref(record.id), icon: Eye },
							{ type: "link", label: "Edit", href: getMasterAnnouncementEditHref(record.id), icon: Edit3 },
							{ type: "button", label: "Delete", onSelect: () => onDeleteRecord(record), icon: Trash2, tone: "danger" },
						]}
					/>
				</div>
			);
		default:
			return null;
	}
}
