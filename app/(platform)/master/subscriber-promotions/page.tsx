import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterSubscriberPromotionListPage } from "@/app/src/platform/master/ui/subscriber-promotions/MasterSubscriberPromotionListPage";

export const metadata: Metadata = {
	title: `Subscriber Promotions | ${AppName}`,
	description: `Assign subscriber promotions for ${AppName}.`,
};

export default function MasterSubscriberPromotionsPage() {
	return <MasterSubscriberPromotionListPage />;
}
