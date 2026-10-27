import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterInvoiceSubscriberPage } from "@gr8books/frontend/platform/ui/master/invoices/MasterInvoiceSubscriberPage";

export const metadata: Metadata = {
	title: `Subscriber Ledger | ${AppName}`,
	description: `Master subscriber revenue and transaction ledger for ${AppName}.`,
};

export default async function Page({
	params,
}: {
	params: Promise<{ subscriberId: string }>;
}) {
	const resolvedParams = await params;
	return <MasterInvoiceSubscriberPage subscriberId={resolvedParams.subscriberId} />;
}
