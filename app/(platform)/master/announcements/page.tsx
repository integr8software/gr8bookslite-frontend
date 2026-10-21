import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { MasterPreviewPage } from "@gr8books/platform/ui/master/MasterPreviewPage";

export const metadata: Metadata = {
	title: `Announcements | ${AppName}`,
	description: `Master announcements for ${AppName}.`,
};

export default function MasterAnnouncementsPage() {
	return <MasterPreviewPage pageKey="announcements" />;
}
