import type { AuthProfile } from "@gr8books/platform/types/auth/AuthTypes";
import { GetPostAuthRedirectPathFromProfile } from "@gr8books/platform/services/auth/AuthRedirects";
export { OnboardingRoutePath } from "@gr8books/platform/services/auth/AuthRouteConstants";

export function RequiresOnboarding(profile: AuthProfile | undefined) {
  return profile?.onboarding.requiresCompanySetup === true;
}

export function GetCompletedOnboardingDestination(profile: AuthProfile) {
  return GetPostAuthRedirectPathFromProfile(profile);
}
