import type { Metadata } from "next";
import TermsOfServiceForm from "@gr8books/frontend/platform/ui/auth/TermsOfServiceForm";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";

export const metadata: Metadata = {
  title: `Terms of Service | ${AppName}`,
  description: `Review the terms and conditions for using ${AppName}.`,
};

export default function TermsOfServicePage() {
  return <TermsOfServiceForm />;
}
