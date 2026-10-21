import type { Metadata } from "next";
import PrivacyPolicyForm from "@gr8books/platform/ui/auth/PrivacyPolicyForm";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";

export const metadata: Metadata = {
  title: `Data Privacy Statement | ${AppName}`,
  description: `Learn how ${AppName} collects, protects, and uses your data.`,
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyForm />;
}
