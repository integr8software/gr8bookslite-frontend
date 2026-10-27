import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterPromotionFormPage } from "@gr8books/frontend/platform/ui/master/promotions/MasterPromotionFormPage";

export const metadata: Metadata = {
	title: `Add Promotion | ${AppName}`,
	description: `Add a master promotion record for ${AppName}.`,
};

export default function Page() {
	return <MasterPromotionFormPage mode="add" />;
}
