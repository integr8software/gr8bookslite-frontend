import type { Metadata } from "next";
import { OtpFormClientOnly } from "@/app/src/platform/auth/ui/OtpFormClientOnly";
import { GradientBlurBackground } from "@/app/src/shared/ui/backgrounds/GradientBlurBackground";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";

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
