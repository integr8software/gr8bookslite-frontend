import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { MasterSubscriptionsPage as MasterSubscriptionsModulePage } from "@gr8books/platform/ui/master/subscriptions/MasterSubscriptionsPage";

export const metadata: Metadata = {
	title: `Subscription | ${AppName}`,
	description: `Master subscriber duration and billing review for ${AppName}.`,
};

export default function MasterSubscriptionsPage() {
	return <MasterSubscriptionsModulePage />;
}
