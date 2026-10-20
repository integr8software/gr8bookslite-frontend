import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterPreviewPage } from "@/app/src/platform/master/ui/MasterPreviewPage";

export const metadata: Metadata = {
	title: `Support Tickets | ${AppName}`,
	description: `Master support tickets for ${AppName}.`,
};

export default function MasterSupportTicketsPage() {
	return <MasterPreviewPage pageKey="supportTickets" />;
}
