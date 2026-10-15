import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterPreviewPage } from "@/app/src/platform/master/ui/MasterPreviewPage";

export const metadata: Metadata = {
	title: `Announcements | ${AppName}`,
	description: `Master announcements for ${AppName}.`,
};

export default function MasterAnnouncementsPage() {
	return <MasterPreviewPage pageKey="announcements" />;
}
