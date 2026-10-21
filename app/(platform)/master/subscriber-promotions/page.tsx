import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { MasterSubscriberPromotionListPage } from "@gr8books/platform/ui/master/subscriber-promotions/MasterSubscriberPromotionListPage";

export const metadata: Metadata = {
	title: `Subscriber Promotions | ${AppName}`,
	description: `Assign subscriber promotions for ${AppName}.`,
};

export default function MasterSubscriberPromotionsPage() {
	return <MasterSubscriberPromotionListPage />;
}
