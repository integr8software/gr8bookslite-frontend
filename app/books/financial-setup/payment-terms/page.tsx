import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PaymentTermsListPage } from "@gr8books/frontend/products/books/ui/financial-setup/payment-terms/PaymentTermsListPage";

const PageTitle = "Payment Terms";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceFinancialManagementPaymentTermsPage() {
  return <PaymentTermsListPage />;
}
