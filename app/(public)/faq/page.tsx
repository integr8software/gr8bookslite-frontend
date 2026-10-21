import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import FAQPage from "@gr8books/public-site/landing-page/ui/FAQPage";

export const metadata: Metadata = {
	title: `FAQ | ${AppName}`,
	description: `Find answers to common questions about ${AppName}, account access, accounting, inventory, and workspace management.`,
};

export default function Page() {
	return <FAQPage />;
}
