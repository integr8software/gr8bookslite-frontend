import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import ContactUsPage from "@/app/src/public-site/landing-page/ui/ContactUsPage";

export const metadata: Metadata = {
	title: `Contact Us | ${AppName}`,
	description: `Contact us about your ${AppName} account, workspace, billing, or subscription.`,
};

export default function Page() {
	return <ContactUsPage />;
}
