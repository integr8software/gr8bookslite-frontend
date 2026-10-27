import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import ContactUsPage from "@gr8books/frontend/public-site/landing-page/ui/ContactUsPage";

export const metadata: Metadata = {
	title: `Contact Us | ${AppName}`,
	description: `Contact us about your ${AppName} account, workspace, billing, or subscription.`,
};

export default function Page() {
	return <ContactUsPage />;
}
