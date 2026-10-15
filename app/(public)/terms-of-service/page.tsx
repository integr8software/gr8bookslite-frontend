import type { Metadata } from "next";
import TermsOfServiceForm from "@/app/src/platform/auth/ui/TermsOfServiceForm";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";

export const metadata: Metadata = {
  title: `Terms of Service | ${AppName}`,
  description: `Review the terms and conditions for using ${AppName}.`,
};

export default function TermsOfServicePage() {
  return <TermsOfServiceForm />;
}
