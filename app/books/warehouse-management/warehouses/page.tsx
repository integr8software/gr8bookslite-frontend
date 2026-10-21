import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { WarehouseListPage } from "@gr8books/books/ui/warehouse-management/warehouses/WarehouseListPage";

const PageTitle = "Warehouse Management";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function WarehousePage() {
  return <WarehouseListPage />;
}
