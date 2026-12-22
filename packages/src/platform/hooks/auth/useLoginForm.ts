"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { AuthActionStatuses, InitialAuthActionState, type AuthActionState, type LoginCredentials } from "@gr8books/frontend/platform/types/auth/AuthTypes";
import { ClearPendingVerificationEmail, SavePendingVerificationEmail } from "@gr8books/frontend/platform/data/auth/AuthVerificationStorage";
import { AuthenticatedSessionMarker } from "@gr8books/frontend/platform/data/auth/AuthSessionStorage";
import { LoginWithFrontendAuthSession } from "@gr8books/frontend/platform/services/auth/AuthApi";
import { GetFallbackPostAuthRedirectPath, IsOnboardingRedirectPath, IsSystemRedirectPath } from "@gr8books/frontend/platform/services/auth/AuthRedirects";
import { AuthQueryKeys } from "@gr8books/frontend/platform/services/auth/AuthQueryKeys";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { LoginSchema } from "@gr8books/frontend/platform/validations/auth/AuthValidation";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type LoginFormValues = {
  email: string;
};

const SessionActiveElsewhereMessage = "This account is already logged in to other device.";

const InitialLoginFormValues: LoginFormValues = {
  email: "",
};

function GetSubmittedValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function GetPurchaseRequestPdfRedirectPath(value: string | null) {
  return value && /^\/(?:(?:books|accounting)\/)?purchasing\/purchase-request\/view\/[^/?#]+\?pdf=1$/.test(value)
    ? value
    : null;
}

export function useLoginForm() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const accessToken = useAppStore((state) => state.accessToken);
  const setAccessToken = useAppStore((state) => state.setAccessToken);
  const [state, setState] = useState<AuthActionState>(InitialAuthActionState);
  const [formValues, setFormValues] = useState<Partial<LoginFormValues>>({});
  // Credentials held in memory only, so "Logout other devices" can retry the same login.
  const [sessionConflictCredentials, setSessionConflictCredentials] = useState<LoginCredentials | null>(null);
  const loginMutation = useMutation({
    mutationFn: LoginWithFrontendAuthSession,
  });
  const values: LoginFormValues = {
    ...InitialLoginFormValues,
    ...state.formValues,
    ...formValues,
  };
  const shouldShowImmediateSystemLoader =
    state.status === AuthActionStatuses.Success &&
    Boolean(state.redirectTo) &&
    IsSystemRedirectPath(state.redirectTo ?? GetFallbackPostAuthRedirectPath(accessToken));
  const successfulAuthRedirectPath =
    state.status === AuthActionStatuses.Success ? (state.redirectTo ?? GetFallbackPostAuthRedirectPath(accessToken)) : null;
  const isResolvingPostAuthRef = useRef(false);
  const isForcedLogin = searchParams.get("force") === "true";

  function updateValues(nextValues: Partial<LoginFormValues>) {
    setFormValues((currentValues) => ({
      ...currentValues,
      ...nextValues,
    }));
  }

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    updateValues({ email: event.target.value });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loginMutation.isPending) {
      return;
    }

    const submittedFormData = new FormData(event.currentTarget);
    const email = GetSubmittedValue(submittedFormData, "email");
    const password = GetSubmittedValue(submittedFormData, "password");
    const rememberMe = submittedFormData.has("rememberMe");

    updateValues({
      email,
    });

    const parsed = LoginSchema.safeParse({ email, password });

    if (!parsed.success) {
      setState({
        ...InitialAuthActionState,
        status: AuthActionStatuses.Error,
        message: "Email or Password is incorrect.",
        errors: parsed.error.flatten().fieldErrors,
        formValues: { email },
      });
      return;
    }

    await submitLogin({
      email: parsed.data.email,
      password: parsed.data.password,
      rememberMe,
    });
  }

  async function submitLogin(credentials: LoginCredentials) {
    const { email, rememberMe = false } = credentials;

    try {
      const payload = await loginMutation.mutateAsync(credentials);

      const nextState: AuthActionState = {
        status: AuthActionStatuses.Success,
        message: payload?.message ?? "Login successful.",
        rememberMe,
        redirectTo: payload?.redirectTo === "/books/dashboard"
          ? GetPurchaseRequestPdfRedirectPath(searchParams.get("redirect")) ?? payload.redirectTo
          : payload?.redirectTo,
      };

      setSessionConflictCredentials(null);
      setState(nextState);
      ClearPendingVerificationEmail();
      queryClient.removeQueries({ queryKey: AuthQueryKeys.all });
      isResolvingPostAuthRef.current = true;
      setAccessToken(AuthenticatedSessionMarker);
      toast.success(nextState.message);
      if (nextState.redirectTo) {
        router.push(nextState.redirectTo);
        return;
      }
      router.push(GetFallbackPostAuthRedirectPath(null));
    } catch (error) {
      const message = getApiErrorMessage(error, "Email or Password is incorrect.");

      if (message === SessionActiveElsewhereMessage && !credentials.forceLogin) {
        setSessionConflictCredentials(credentials);
        return;
      }

      const passwordMessage = message.startsWith("This account does not have a password yet.")
        ? message
        : "Email or Password is incorrect.";
      const nextState: AuthActionState = {
        status: AuthActionStatuses.Error,
        message,
        errors: {
          password: [passwordMessage],
        },
        formValues: { email },
      };

      setSessionConflictCredentials(null);
      setState(nextState);
      isResolvingPostAuthRef.current = false;
      toast.error(message);
      if (message.startsWith("Please verify your email before logging in.")) {
        SavePendingVerificationEmail(email);
        router.push("/auth/verify-email");
      }
    }
  }

  function handleLogoutOtherDevices() {
    if (sessionConflictCredentials && !loginMutation.isPending) {
      void submitLogin({ ...sessionConflictCredentials, forceLogin: true });
    }
  }

  function handleCancelSessionConflict() {
    setSessionConflictCredentials(null);
  }

  useEffect(() => {
    if (accessToken && !isResolvingPostAuthRef.current && !isForcedLogin) {
      router.replace(GetFallbackPostAuthRedirectPath(accessToken));
    }
  }, [accessToken, isForcedLogin, router]);

  return {
    state,
    pending: loginMutation.isPending,
    isSystemRedirecting: shouldShowImmediateSystemLoader,
    isOnboardingRedirecting: IsOnboardingRedirectPath(successfulAuthRedirectPath),
    values,
    handleEmailChange,
    handleSubmit,
    hasSessionConflict: sessionConflictCredentials !== null,
    handleLogoutOtherDevices,
    handleCancelSessionConflict,
  };
}
