import type { Metadata } from "next";
import ReturnAndRefundPolicyForm from "@gr8books/frontend/platform/ui/auth/ReturnAndRefundPolicyForm";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";

export const metadata: Metadata = {
	title: `Return & Refund Policy | ${AppName}`,
	description: `Read the return and refund policy for ${AppName} subscriptions and services.`,
};

export default function ReturnAndRefundPolicyPage() {
	return <ReturnAndRefundPolicyForm />;
}
