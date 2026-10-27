import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import {
	AppDescription,
	AppKeywords,
} from "@gr8books/frontend/shared/constants/app/AppMetadata";
import { LandingPage } from "@gr8books/frontend/public-site/landing-page/ui/LandingPage";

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
