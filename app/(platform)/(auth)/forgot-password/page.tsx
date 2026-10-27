import type { Metadata } from "next";
import { GradientBlurBackground } from "@gr8books/frontend/shared/ui/backgrounds/GradientBlurBackground";
import { ForgotPasswordForm } from "@gr8books/frontend/platform/ui/auth/ForgotPasswordForm";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";

export const metadata: Metadata = {
	title: `Forgot password | ${AppName}`,
};

export default function ForgotPasswordPage() {
	return (
		<div className="relative isolate min-h-screen">
			<GradientBlurBackground />
			<ForgotPasswordForm />
		</div>
	);
}
