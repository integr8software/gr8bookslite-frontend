import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { WarehouseAccessListPage } from "@/app/src/products/accounting/ui/warehouse-management/warehouse-access/WarehouseAccessListPage";

const PageTitle = "Warehouse Access";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function WarehouseAccessModulePage() {
	return <WarehouseAccessListPage />;
}
