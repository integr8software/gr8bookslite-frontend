import type { Metadata } from "next";
import { WarehouseTransferFormPage } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouse-transfers/WarehouseTransferFormPage";

const PageTitle = "Edit Warehouse Transfer";

export const metadata: Metadata = {
	title: PageTitle,
};

export default function EditWarehouseTransferPage() {
	return <WarehouseTransferFormPage />;
}
