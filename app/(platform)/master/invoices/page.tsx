import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { MasterInvoiceListPage } from "@gr8books/platform/ui/master/invoices/MasterInvoiceListPage";

export const metadata: Metadata = {
	title: `Revenue & Transactions | ${AppName}`,
	description: `Master platform revenue and transactions ledger for ${AppName}.`,
};

export default function Page() {
	return <MasterInvoiceListPage />;
}

