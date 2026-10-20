import type { AuthProfile } from "@/app/src/platform/auth/types/AuthTypes";
import { GetPostAuthRedirectPathFromProfile } from "@/app/src/platform/auth/services/AuthRedirects";
export { OnboardingRoutePath } from "@/app/src/platform/auth/services/AuthRouteConstants";

export function RequiresOnboarding(profile: AuthProfile | undefined) {
  return profile?.onboarding.requiresCompanySetup === true;
}

export function GetCompletedOnboardingDestination(profile: AuthProfile) {
  return GetPostAuthRedirectPathFromProfile(profile);
}
