import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { MasterPreviewPage } from "@gr8books/platform/ui/master/MasterPreviewPage";

export const metadata: Metadata = {
	title: `Support Tickets | ${AppName}`,
	description: `Master support tickets for ${AppName}.`,
};

export default function MasterSupportTicketsPage() {
	return <MasterPreviewPage pageKey="supportTickets" />;
}
