"use client";

import Link from "next/link";
import { CalendarClock, CircleCheck, FilePenLine, Plus, TimerOff } from "lucide-react";
import { MasterAnnouncementAddHref } from "@gr8books/frontend/platform/constants/master/announcements/MasterAnnouncementConstants";
import { useMasterAnnouncementListPage } from "@gr8books/frontend/platform/hooks/master/announcements/useMasterAnnouncementListPage";
import { MasterAnnouncementTable } from "@gr8books/frontend/platform/ui/master/announcements/MasterAnnouncementTable";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

export function MasterAnnouncementListPage() {
	const { confirmDeleteRecord, counts, pendingDeleteRecord, ...listPage } = useMasterAnnouncementListPage();

	return (
		<section className="grid gap-3">
			<ModuleHeader
				variant="card"
				titleAs="h1"
				eyebrow="Master"
				title="Announcements"
				description="Publish notices to all companies or a selected few, and schedule when they go live and expire."
				actions={
					<Link href={MasterAnnouncementAddHref} className={moduleHeaderActionClassNames.primary}>
						<Plus className="h-4 w-4" aria-hidden="true" />
						Create Announcement
					</Link>
				}
			/>

			<ModuleStatisticCards
				isLoading={listPage.isLoading}
				items={[
					{ icon: CircleCheck, label: "Live", tone: "emerald", value: counts.live },
					{ icon: CalendarClock, label: "Scheduled", tone: "blue", value: counts.scheduled },
					{ icon: FilePenLine, label: "Draft", tone: "slate", value: counts.draft },
					{ icon: TimerOff, label: "Expired", tone: "amber", value: counts.expired },
				]}
			/>

			<MasterAnnouncementTable {...listPage} />
			<AppDialog
				isOpen={Boolean(pendingDeleteRecord)}
				title="Delete announcement?"
				description={`This permanently removes "${pendingDeleteRecord?.title ?? "the selected announcement"}" for every company. It cannot be undone.`}
				confirmLabel="Delete"
				tone="danger"
				onCancel={() => listPage.setPendingDeleteRecord(null)}
				onConfirm={confirmDeleteRecord}
			/>
		</section>
	);
}
