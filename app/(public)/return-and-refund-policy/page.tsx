import type { Metadata } from "next";
import ReturnAndRefundPolicyForm from "@/app/src/platform/auth/ui/ReturnAndRefundPolicyForm";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";

export const metadata: Metadata = {
	title: `Return & Refund Policy | ${AppName}`,
	description: `Read the return and refund policy for ${AppName} subscriptions and services.`,
};

export default function ReturnAndRefundPolicyPage() {
	return <ReturnAndRefundPolicyForm />;
}
