"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ClearLegacyAuthStorage } from "@gr8books/frontend/platform/data/auth/AuthSessionStorage";
import { ClearPendingVerificationEmail } from "@gr8books/frontend/platform/data/auth/AuthVerificationStorage";
import { ClearAiAssistantStorage } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { AuthQueryKeys } from "@gr8books/frontend/platform/services/auth/AuthQueryKeys";
import { BeginIntentionalLogout } from "@gr8books/frontend/platform/services/auth/AuthSessionExpired";
import { LogoutFrontendAuthSession } from "@gr8books/frontend/platform/services/auth/AuthApi";

export function useLogout() {
  const queryClient = useQueryClient();
  const beginShellContextSwitch = useAppStore(
    (state) => state.beginShellContextSwitch,
  );

  return async function logout() {
    BeginIntentionalLogout();
    beginShellContextSwitch("Logging out...");

    try {
      await LogoutFrontendAuthSession();
    } catch {
      // Local logout should still complete when cookie clearing fails.
    } finally {
      ClearLegacyAuthStorage();
      ClearPendingVerificationEmail();
      ClearAiAssistantStorage();
      queryClient.clear();
      queryClient.removeQueries({ queryKey: AuthQueryKeys.all });
      window.location.replace("/login");
    }
  };
}
