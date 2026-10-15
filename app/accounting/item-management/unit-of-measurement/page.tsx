import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { UnitOfMeasurementListPage } from "@/app/src/products/accounting/ui/item-management/unit-of-measurement/UnitOfMeasurementListPage";

const PageTitle = "Unit of Measurement";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function UnitOfMeasurementPage() {
	return <UnitOfMeasurementListPage />;
}
