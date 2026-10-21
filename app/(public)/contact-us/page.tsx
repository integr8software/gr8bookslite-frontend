import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import ContactUsPage from "@gr8books/public-site/landing-page/ui/ContactUsPage";

export const metadata: Metadata = {
	title: `Contact Us | ${AppName}`,
	description: `Contact us about your ${AppName} account, workspace, billing, or subscription.`,
};

export default function Page() {
	return <ContactUsPage />;
}
