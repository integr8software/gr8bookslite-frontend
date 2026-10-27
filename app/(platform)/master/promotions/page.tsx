import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterPromotionListPage } from "@gr8books/frontend/platform/ui/master/promotions/MasterPromotionListPage";

export const metadata: Metadata = {
	title: `Promotions | ${AppName}`,
	description: `Master promotion records for ${AppName}.`,
};

export default function Page() {
	return <MasterPromotionListPage />;
}
