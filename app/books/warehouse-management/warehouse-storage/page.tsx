import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { WarehouseStorageListPage } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouse-storage/WarehouseStorageListPage";

const PageTitle = "Warehouse Storage";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function WarehouseStoragePage() {
	return <WarehouseStorageListPage />;
}
