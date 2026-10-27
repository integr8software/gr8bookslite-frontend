import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MultiCurrencySetupListPage } from "@gr8books/frontend/products/books/ui/system-administration/multi-currency-setup/MultiCurrencySetupListPage";

const PageTitle = "Multi-Currency Setup";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationMultiCurrencySetupPage() {
	return <MultiCurrencySetupListPage />;
}
