"use client";

import Link from "next/link";
import { LockKeyhole, Mail } from "lucide-react";
import { useGoogleAuthSessionRedirect } from "@gr8books/frontend/platform/hooks/auth/useGoogleAuthSessionRedirect";
import { useLoginForm } from "@gr8books/frontend/platform/hooks/auth/useLoginForm";
import { BuildGoogleAuthUrl } from "@gr8books/frontend/platform/services/auth/AuthApi";
import { AuthDivider } from "@gr8books/frontend/platform/ui/auth/AuthDivider";
import { AuthField } from "@gr8books/frontend/platform/ui/auth/AuthField";
import { AuthFormCard } from "@gr8books/frontend/platform/ui/auth/AuthFormCard";
import { AuthSwitchLink } from "@gr8books/frontend/platform/ui/auth/AuthFormTransition";
import { AuthGoogleButton } from "@gr8books/frontend/platform/ui/auth/AuthGoogleButton";
import { AuthPageShell } from "@gr8books/frontend/platform/ui/auth/AuthPageShell";
import { AuthSubmitButton } from "@gr8books/frontend/platform/ui/auth/AuthSubmitButton";
import { OnboardingDraftLoadingScreen } from "@gr8books/frontend/platform/ui/onboarding/OnboardingDraftLoadingScreen";
import { MainLoadingScreen } from "@gr8books/frontend/shared/ui/feedback/MainLoadingScreen";

export function LoginForm() {
	const {
		state,
		pending,
		isSystemRedirecting,
		isOnboardingRedirecting,
		values,
		handleEmailChange,
		handleSubmit,
		hasSessionConflict,
		handleLogoutOtherDevices,
		handleCancelSessionConflict,
	} = useLoginForm();
	const { redirectState: googleRedirectState } =
		useGoogleAuthSessionRedirect();
	const googleAuthUrl = BuildGoogleAuthUrl("login");

	if (isOnboardingRedirecting || googleRedirectState === "onboarding") {
		return <OnboardingDraftLoadingScreen isFullScreen />;
	}

	if (isSystemRedirecting || googleRedirectState === "system") {
		return <MainLoadingScreen />;
	}

	if (hasSessionConflict) {
		return (
			<AuthPageShell>
				<AuthFormCard
					title="This account is already logged in to other device."
					description="One user account cannot be used concurrently on another device. Please log out of other devices first before using it on another device."
				>
					<div className="mt-8 flex flex-col gap-3">
						<button
							type="button"
							onClick={handleLogoutOtherDevices}
							disabled={pending}
							className="w-full rounded-lg bg-darknavy px-4 py-3 text-sm font-semibold text-white transition hover:bg-darknavy/90 disabled:cursor-not-allowed disabled:opacity-60"
						>
							{pending ? "Signing in..." : "Logout other devices with the same user account"}
						</button>
						<button
							type="button"
							onClick={handleCancelSessionConflict}
							disabled={pending}
							className="w-full rounded-lg border border-darknavy/15 px-4 py-3 text-sm font-semibold text-darknavy transition hover:bg-offwhite disabled:cursor-not-allowed disabled:opacity-60"
						>
							Logout this session and go back to login page
						</button>
					</div>
				</AuthFormCard>
			</AuthPageShell>
		);
	}

	return (
		<AuthPageShell>
			<AuthFormCard
				title="Sign in to your account"
				description="Access your accounting workspace, inventory, and team settings."
			>
				<div className="mt-8">
					<AuthGoogleButton
						href={googleAuthUrl}
						label="Continue with Google"
					/>
				</div>

				<div className="my-7">
					<AuthDivider />
				</div>

				<form onSubmit={handleSubmit} className="space-y-5" noValidate>
					<AuthField
						label="Email address"
						name="email"
						type="email"
						autoComplete="email"
						placeholder="you@company.com"
						value={values.email}
						onChange={handleEmailChange}
						errors={state.errors?.email}
						leadingIcon={<Mail className="h-4 w-4" />}
					/>
					<AuthField
						label="Password"
						name="password"
						type="password"
						autoComplete="current-password"
						placeholder="Enter your password"
						errors={state.errors?.password}
						leadingIcon={<LockKeyhole className="h-4 w-4" />}
					/>

					<div className="flex items-center justify-between gap-4 text-sm">
						<label className="flex cursor-pointer items-center gap-2.5 text-darknavy/60">
							<input
								type="checkbox"
								name="rememberMe"
								className="h-4 w-4 rounded border-darknavy/20 accent-skyblue focus:ring-2 focus:ring-skyblue/30"
							/>
							<span>Remember me</span>
						</label>
						<Link
							href="/forgot-password"
							className="font-semibold text-darknavy transition hover:text-sky-700"
						>
							Forgot password?
						</Link>
					</div>

					<AuthSubmitButton
						idleLabel="Sign in"
						pendingLabel="Signing in..."
						pending={pending}
					/>
				</form>

				<div className="mt-8 border-t border-darknavy/10 pt-7 text-center">
					<p className="text-sm text-darknavy/60">
						Don&apos;t have an account?{" "}
						<AuthSwitchLink
							href="/signup"
							direction="forward"
							className="font-semibold text-darknavy transition hover:text-sky-700"
						>
							Create one free
						</AuthSwitchLink>
					</p>
					<p className="mt-5 text-xs leading-5 text-darknavy/45">
						By signing in, you agree to our{" "}
						<Link
							href="/terms-of-service"
							className="font-bold text-darknavy/70 hover:text-sky-700"
						>
							Terms of Service
						</Link>
						,{" "}
						<Link
							href="/privacy-policy"
							className="font-bold text-darknavy/70 hover:text-sky-700"
						>
							Privacy Policy
						</Link>
						, and{" "}
						<Link
							href="/return-and-refund-policy"
							className="font-bold text-darknavy/70 hover:text-sky-700"
						>
							Return & Refund Policy
						</Link>
						.
					</p>
				</div>
			</AuthFormCard>
		</AuthPageShell>
	);
}
