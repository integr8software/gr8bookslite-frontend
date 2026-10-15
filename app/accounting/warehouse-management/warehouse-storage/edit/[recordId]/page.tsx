import type { Metadata } from "next";
import { WarehouseStorageFormPage } from "@/app/src/products/accounting/ui/warehouse-management/warehouse-storage/WarehouseStorageFormPage";

const PageTitle = "Edit Warehouse Storage";

export const metadata: Metadata = {
	title: PageTitle,
};

export default function EditWarehouseStoragePage() {
	return <WarehouseStorageFormPage />;
}
