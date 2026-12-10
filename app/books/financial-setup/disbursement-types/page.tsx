import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { DisbursementTypeListPage } from "@gr8books/frontend/products/books/ui/financial-setup/disbursement-types/DisbursementTypeListPage";

const PageTitle = "Disbursement Types";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function DisbursementTypePage() {
  return <DisbursementTypeListPage />;
}
