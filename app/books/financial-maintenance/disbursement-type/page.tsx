import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { DisbursementTypeListPage } from "@gr8books/books/ui/financial-maintenance/disbursement-type/DisbursementTypeListPage";

const PageTitle = "Disbursement Type";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function DisbursementTypePage() {
  return <DisbursementTypeListPage />;
}
