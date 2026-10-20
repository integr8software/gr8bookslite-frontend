import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MultiCurrencySetupFormPage } from "@/app/src/products/books/ui/system-administration/multi-currency-setup/MultiCurrencySetupFormPage";

const PageTitle = "Edit Multi-Currency Setup";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationMultiCurrencySetupEditPage() {
	return <MultiCurrencySetupFormPage />;
}
