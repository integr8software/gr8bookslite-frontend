import type { Metadata } from "next";
import PrivacyPolicyForm from "@/app/src/platform/auth/ui/PrivacyPolicyForm";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";

export const metadata: Metadata = {
  title: `Data Privacy Statement | ${AppName}`,
  description: `Learn how ${AppName} collects, protects, and uses your data.`,
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyForm />;
}
