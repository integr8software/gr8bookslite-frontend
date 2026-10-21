import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { MasterSubscriberPromotionFormPage } from "@gr8books/platform/ui/master/subscriber-promotions/MasterSubscriberPromotionFormPage";

export const metadata: Metadata = {
	title: `Give Promotion | ${AppName}`,
	description: `Assign subscriber promotions for ${AppName}.`,
};

export default function Page() {
	return <MasterSubscriberPromotionFormPage />;
}
