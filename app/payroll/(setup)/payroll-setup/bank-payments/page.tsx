import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BankPaymentsPage } from "@gr8books/frontend/products/payroll/ui/payroll-setup/bank-payments/BankPaymentsPage";

const PageTitle = "Bank & Payments";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function BankPaymentsPageRoute() {
  return <BankPaymentsPage />;
}
