import type { Metadata } from "next";
import { WarehouseTransferFormPage } from "@/app/src/products/accounting/ui/warehouse-management/warehouse-transfers/WarehouseTransferFormPage";

const PageTitle = "Add Warehouse Transfer";

export const metadata: Metadata = {
	title: PageTitle,
};

export default function AddWarehouseTransferPage() {
	return <WarehouseTransferFormPage />;
}
