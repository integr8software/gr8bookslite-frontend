import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { WarehouseInventoryStockListPage } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockListPage";

const PageTitle = "Warehouse Inventory Stock";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function WarehouseInventoryStockPage() {
	return <WarehouseInventoryStockListPage />;
}
