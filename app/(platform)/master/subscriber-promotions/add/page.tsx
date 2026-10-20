import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterSubscriberPromotionFormPage } from "@/app/src/platform/master/ui/subscriber-promotions/MasterSubscriberPromotionFormPage";

export const metadata: Metadata = {
	title: `Give Promotion | ${AppName}`,
	description: `Assign subscriber promotions for ${AppName}.`,
};

export default function Page() {
	return <MasterSubscriberPromotionFormPage />;
}
