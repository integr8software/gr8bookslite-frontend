"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ClearLegacyAuthStorage } from "@/app/src/platform/auth/data/AuthSessionStorage";
import { ClearPendingVerificationEmail } from "@/app/src/platform/auth/data/AuthVerificationStorage";
import { ClearAiAssistantStorage } from "@/app/src/shared/data/ai-assistant/AiAssistantData";
import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";
import { AuthQueryKeys } from "@/app/src/platform/auth/services/AuthQueryKeys";
import { BeginIntentionalLogout } from "@/app/src/platform/auth/services/AuthSessionExpired";

export function useLogout() {
  const queryClient = useQueryClient();
  const beginShellContextSwitch = useAppStore(
    (state) => state.beginShellContextSwitch,
  );

  return async function logout() {
    BeginIntentionalLogout();
    beginShellContextSwitch("Logging out...");

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        cache: "no-store",
      });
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
