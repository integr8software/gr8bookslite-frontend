import type { Metadata } from "next";
import { WarehouseStorageFormPage } from "@gr8books/books/ui/warehouse-management/warehouse-storage/WarehouseStorageFormPage";

const PageTitle = "Edit Warehouse Storage";

export const metadata: Metadata = {
	title: PageTitle,
};

export default function EditWarehouseStoragePage() {
	return <WarehouseStorageFormPage />;
}
