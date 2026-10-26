import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { SignatoriesPage } from "@gr8books/payroll/ui/payroll-setup/signatories/SignatoriesPage";

const PageTitle = "Signatories";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SignatoriesPageRoute() {
  return <SignatoriesPage />;
}
