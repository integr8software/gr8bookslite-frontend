import type { Metadata } from "next";
import { GradientBlurBackground } from "@/app/src/shared/ui/backgrounds/GradientBlurBackground";
import { ForgotPasswordForm } from "@/app/src/platform/auth/ui/ForgotPasswordForm";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";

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
