import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { MultiCurrencySetupFormPage } from "@gr8books/books/ui/system-administration/multi-currency-setup/MultiCurrencySetupFormPage";

const PageTitle = "Edit Multi-Currency Setup";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationMultiCurrencySetupEditPage() {
	return <MultiCurrencySetupFormPage />;
}
