import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { WarehouseTransfersListPage } from "@/app/src/products/accounting/ui/warehouse-management/warehouse-transfers/WarehouseTransfersListPage";

const PageTitle = "Warehouse Transfers";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function WarehouseTransfersPage() {
	return <WarehouseTransfersListPage />;
}
