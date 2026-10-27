"use client";

import { type ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
	GetCompletedOnboardingDestination,
	RequiresOnboarding,
} from "@gr8books/frontend/platform/services/auth/AuthRouteState";
import { MainLoadingScreen } from "@gr8books/frontend/shared/ui/feedback/MainLoadingScreen";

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
