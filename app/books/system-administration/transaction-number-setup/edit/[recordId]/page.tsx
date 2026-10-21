import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { TransactionNumberSetupHref } from "@gr8books/books/constants/system-administration/transaction-number-setup/TransactionNumberSetupConstants";

const PageTitle = "Edit Transaction Number Setup";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationTransactionNumberSetupEditPage() {
	redirect(TransactionNumberSetupHref);
}
