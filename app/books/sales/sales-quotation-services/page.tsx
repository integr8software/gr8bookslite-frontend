import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { SalesQuotationServicesPage } from "@gr8books/frontend/products/books/ui/sales/sales-quotation-services/SalesQuotationServicesPage";
export const metadata: Metadata = { title: `Service Quotation | ${AppName}` };
export default function Page() { return <SalesQuotationServicesPage />; }
