import type { Metadata } from "next";
import { WarehouseAccessRecordFormPage } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouse-access/WarehouseAccessRecordFormPage";

const PageTitle = "Edit Warehouse Access";

export const metadata: Metadata = {
	title: PageTitle,
};

export default function EditWarehouseAccessPage() {
	return <WarehouseAccessRecordFormPage />;
}
