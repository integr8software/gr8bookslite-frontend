"use client";

import { type ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthProfileQuery } from "@/app/src/platform/auth/hooks/useAuthProfileQuery";
import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";
import {
	GetCompletedOnboardingDestination,
	RequiresOnboarding,
} from "@/app/src/platform/auth/services/AuthRouteState";
import { MainLoadingScreen } from "@/app/src/shared/ui/feedback/MainLoadingScreen";

type OnboardingRouteGuardProps = {
	children: ReactNode;
};

export function OnboardingRouteGuard({
	children,
}: OnboardingRouteGuardProps) {
	const router = useRouter();
	const accessToken = useAppStore((state) => state.accessToken);
	const isAuthSessionReady = useAppStore((state) => state.isAuthSessionReady);
	const { data: profile, isFetching } = useAuthProfileQuery({
		accessToken,
		enabled: isAuthSessionReady,
	});
	const shouldRedirectToApplication =
		profile != null && !RequiresOnboarding(profile);

	useEffect(() => {
		if (!shouldRedirectToApplication || !profile) {
			return;
		}

		router.replace(GetCompletedOnboardingDestination(profile));
	}, [profile, router, shouldRedirectToApplication]);

	if (
		!isAuthSessionReady ||
		isFetching ||
		shouldRedirectToApplication
	) {
		return <MainLoadingScreen message="Checking onboarding status..." />;
	}

	return children;
}
