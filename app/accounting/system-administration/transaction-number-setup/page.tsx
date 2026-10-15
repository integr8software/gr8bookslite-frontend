import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { TransactionNumberSetupListPage } from "@/app/src/products/accounting/ui/system-administration/transaction-number-setup/TransactionNumberSetupListPage";

const PageTitle = "Transaction Number Setup";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationTransactionNumberSetupPage() {
	return <TransactionNumberSetupListPage />;
}


