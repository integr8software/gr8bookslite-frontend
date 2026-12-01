"use client";

import Link from "next/link";
import { Archive, ArrowLeft, Rocket, Save, Undo2 } from "lucide-react";
import {
	getMasterAnnouncementEditHref,
	MasterAnnouncementsHref,
} from "@gr8books/frontend/platform/constants/master/announcements/MasterAnnouncementConstants";
import { useMasterAnnouncementFormPage } from "@gr8books/frontend/platform/hooks/master/announcements/useMasterAnnouncementFormPage";
import type { MasterAnnouncementFormPageProps } from "@gr8books/frontend/platform/types/master/announcements/MasterAnnouncementTypes";
import { MasterAnnouncementStateBadge } from "@gr8books/frontend/platform/ui/master/announcements/MasterAnnouncementBadges";
import { MasterAnnouncementFormSections } from "@gr8books/frontend/platform/ui/master/announcements/MasterAnnouncementFormSections";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppSkeleton } from "@gr8books/frontend/shared/ui/feedback/AppSkeleton";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";

export function MasterAnnouncementFormPage({ mode, recordId }: MasterAnnouncementFormPageProps) {
	const form = useMasterAnnouncementFormPage({ mode, recordId });
	const { handleArchive, handlePublish, handleSave, handleUnpublish, isDraft, isReadonly, pending, publishMode, record, state } = form;

	if (form.isLoading) {
		return (
			<section className="grid gap-5">
				<AppSkeleton className="h-28 w-full rounded-lg" />
				<AppSkeleton className="h-96 w-full rounded-lg" />
			</section>
		);
	}

	if (mode !== "add" && !record) {
		return (
			<ModuleNotFound
				title="Announcement not found"
				description="The requested announcement is not available."
				actionHref={MasterAnnouncementsHref}
				actionLabel="Back to Announcements"
			/>
		);
	}

	const busy = pending !== null;
	const title = mode === "add" ? "Create Announcement" : `${mode === "view" ? "View" : "Edit"} ${form.formValues.title || "Announcement"}`;
	const actionClassName = moduleHeaderActionClassNames.primary;

	return (
		<section className="grid gap-5">
			<ModuleHeader
				variant="card"
				titleAs="h1"
				eyebrow="Master"
				title={title}
				description="Compose the message, choose who sees it, and schedule when it goes live and expires."
				actions={
					<>
						<Link href={MasterAnnouncementsHref} className={moduleHeaderActionClassNames.secondary}>
							<ArrowLeft className="h-4 w-4" aria-hidden="true" />
							Back
						</Link>
						{record ? <MasterAnnouncementStateBadge state={state} /> : null}
						{mode === "view" && state !== "ARCHIVED" && record ? (
							<Link href={getMasterAnnouncementEditHref(record.id)} className={actionClassName}>
								Edit
							</Link>
						) : null}
						{!isReadonly ? (
							<>
								<button type="button" onClick={handleSave} disabled={busy} className={moduleHeaderActionClassNames.secondary}>
									<Save className="h-4 w-4" aria-hidden="true" />
									{pending === "save" ? "Saving..." : "Save"}
								</button>
								{isDraft ? (
									<button type="button" onClick={handlePublish} disabled={busy} className={actionClassName}>
										<Rocket className="h-4 w-4" aria-hidden="true" />
										{pending === "publish" ? "Publishing..." : publishMode === "NOW" ? "Publish now" : "Schedule"}
									</button>
								) : null}
								{state === "SCHEDULED" ? (
									<button type="button" onClick={handleUnpublish} disabled={busy} className={moduleHeaderActionClassNames.secondary}>
										<Undo2 className="h-4 w-4" aria-hidden="true" />
										{pending === "unpublish" ? "Unpublishing..." : "Unpublish"}
									</button>
								) : null}
								{record && !isDraft ? (
									<button type="button" onClick={() => form.setIsArchiveConfirmOpen(true)} disabled={busy} className={moduleHeaderActionClassNames.secondary}>
										<Archive className="h-4 w-4" aria-hidden="true" />
										Archive
									</button>
								) : null}
							</>
						) : null}
					</>
				}
			/>

			<MasterAnnouncementFormSections {...form} />

			<AppDialog
				isOpen={form.isArchiveConfirmOpen}
				title={`Archive "${record?.title ?? ""}"?`}
				description="Archived announcements disappear for users immediately and can no longer be edited or republished."
				confirmLabel="Archive"
				pendingLabel="Archiving..."
				tone="danger"
				iconTone="cancel"
				isPending={pending === "archive"}
				onCancel={() => form.setIsArchiveConfirmOpen(false)}
				onConfirm={handleArchive}
			/>
		</section>
	);
}
