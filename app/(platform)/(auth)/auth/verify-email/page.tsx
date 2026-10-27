import type { Metadata } from "next";
import { OtpFormClientOnly } from "@gr8books/frontend/platform/ui/auth/OtpFormClientOnly";
import { GradientBlurBackground } from "@gr8books/frontend/shared/ui/backgrounds/GradientBlurBackground";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";

export const metadata: Metadata = {
	title: `Verify email | ${AppName}`,
};

export default function VerifyEmailPage() {
	return (
		<div className="relative isolate min-h-screen">
			<GradientBlurBackground />
			<OtpFormClientOnly />
		</div>
	);
}
