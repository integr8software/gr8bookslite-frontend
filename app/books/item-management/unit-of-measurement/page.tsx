import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { UnitOfMeasurementListPage } from "@gr8books/frontend/products/books/ui/item-management/unit-of-measurement/UnitOfMeasurementListPage";

const PageTitle = "Units of Measurement";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function UnitOfMeasurementPage() {
	return <UnitOfMeasurementListPage />;
}
