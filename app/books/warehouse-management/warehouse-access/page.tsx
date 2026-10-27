import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { WarehouseAccessListPage } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouse-access/WarehouseAccessListPage";

const PageTitle = "Warehouse Access";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function WarehouseAccessModulePage() {
	return <WarehouseAccessListPage />;
}
