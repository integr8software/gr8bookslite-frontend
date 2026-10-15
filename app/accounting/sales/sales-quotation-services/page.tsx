import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { SalesQuotationServicesPage } from "@/app/src/products/accounting/ui/sales/sales-quotation-services/SalesQuotationServicesPage";
export const metadata: Metadata = { title: `Service Quotation | ${AppName}` };
export default function Page() { return <SalesQuotationServicesPage />; }
