import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import {
	AppDescription,
	AppKeywords,
} from "@/app/src/shared/constants/app/AppMetadata";
import { LandingPage } from "@/app/src/public-site/landing-page/ui/LandingPage";

export const metadata: Metadata = {
	title: `${AppName} | Cloud Accounting and Inventory Software`,
	description: AppDescription,
	keywords: [...AppKeywords],
	alternates: {
		canonical: "/",
	},
};

export default function Page() {
  return <LandingPage />;
}
