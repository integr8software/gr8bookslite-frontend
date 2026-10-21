import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { WarehouseTransfersListPage } from "@gr8books/books/ui/warehouse-management/warehouse-transfers/WarehouseTransfersListPage";

const PageTitle = "Warehouse Transfers";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function WarehouseTransfersPage() {
	return <WarehouseTransfersListPage />;
}
