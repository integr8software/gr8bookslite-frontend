import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { TransactionNumberSetupListPage } from "@gr8books/frontend/products/books/ui/system-administration/transaction-number-setup/TransactionNumberSetupListPage";

const PageTitle = "Transaction Number Setup";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationTransactionNumberSetupPage() {
	return <TransactionNumberSetupListPage />;
}


