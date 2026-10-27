"use client";

import { useQuery } from "@tanstack/react-query";
import { GetAuthProfile } from "@gr8books/frontend/platform/services/auth/AuthApi";
import {
  AuthQueryKeys,
  CreateAuthAccessTokenQueryScope,
} from "@gr8books/frontend/platform/services/auth/AuthQueryKeys";

type UseAuthProfileQueryParams = {
  accessToken: string | null;
  enabled?: boolean;
};

export function useAuthProfileQuery({
  accessToken,
  enabled = true,
}: UseAuthProfileQueryParams) {
  return useQuery({
    enabled: enabled && Boolean(accessToken),
    queryKey: AuthQueryKeys.profile(
      CreateAuthAccessTokenQueryScope(accessToken),
    ),
    queryFn: async () => GetAuthProfile(accessToken),
    retry: false,
  });
}
