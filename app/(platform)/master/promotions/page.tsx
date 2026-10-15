import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterPromotionListPage } from "@/app/src/platform/master/ui/promotions/MasterPromotionListPage";

export const metadata: Metadata = {
	title: `Promotions | ${AppName}`,
	description: `Master promotion records for ${AppName}.`,
};

export default function Page() {
	return <MasterPromotionListPage />;
}
