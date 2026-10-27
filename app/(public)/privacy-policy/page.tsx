import type { Metadata } from "next";
import PrivacyPolicyForm from "@gr8books/frontend/platform/ui/auth/PrivacyPolicyForm";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";

export const metadata: Metadata = {
  title: `Data Privacy Statement | ${AppName}`,
  description: `Learn how ${AppName} collects, protects, and uses your data.`,
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyForm />;
}
