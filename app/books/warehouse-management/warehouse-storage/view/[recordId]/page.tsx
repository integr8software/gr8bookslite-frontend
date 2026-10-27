import type { Metadata } from "next";
import { WarehouseStorageFormPage } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouse-storage/WarehouseStorageFormPage";

const PageTitle = "View Warehouse Storage";

export const metadata: Metadata = {
	title: PageTitle,
};

export default function ViewWarehouseStoragePage() {
	return <WarehouseStorageFormPage />;
}
