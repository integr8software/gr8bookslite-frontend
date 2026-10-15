import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { WarehouseStorageListPage } from "@/app/src/products/accounting/ui/warehouse-management/warehouse-storage/WarehouseStorageListPage";

const PageTitle = "Warehouse Storage";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function WarehouseStoragePage() {
	return <WarehouseStorageListPage />;
}
