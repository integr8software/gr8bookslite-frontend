"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RealtimeEvents } from "@gr8books/frontend/platform/constants/realtime/RealtimeConstants";
import { useRealtimeInvalidate } from "@gr8books/frontend/platform/hooks/realtime/useRealtimeInvalidate";
import {
  AcknowledgeAnnouncement,
  GetActiveAnnouncements,
  MarkAnnouncementRead,
  type ActiveAnnouncement,
} from "@gr8books/frontend/platform/services/announcements/AnnouncementApi";
import { AnnouncementQueryKeys } from "@gr8books/frontend/platform/services/announcements/AnnouncementQueryKeys";

const NoAnnouncements: ActiveAnnouncement[] = [];

export function useActiveAnnouncements(companyId: number | null, enabled: boolean) {
  const queryClient = useQueryClient();
  const queryKey = AnnouncementQueryKeys.active(companyId);
  const query = useQuery({
    queryKey,
    queryFn: GetActiveAnnouncements,
    enabled,
    refetchInterval: 300_000,
    refetchOnWindowFocus: true,
    retry: false,
  });
  useRealtimeInvalidate(RealtimeEvents.announcementsChanged, queryKey);

  const invalidate = () => queryClient.invalidateQueries({ queryKey });
  const readMutation = useMutation({ mutationFn: MarkAnnouncementRead, onSuccess: invalidate });
  const acknowledgeMutation = useMutation({ mutationFn: AcknowledgeAnnouncement, onSuccess: invalidate });

  const announcements = query.data ?? NoAnnouncements;
  // The API returns newest first.
  const bannerAnnouncements = useMemo(
    () => announcements.filter((announcement) => announcement.severity === "WARNING" && !announcement.isRead),
    [announcements],
  );
  const criticalAnnouncement = useMemo(
    () => announcements.filter((announcement) => announcement.severity === "CRITICAL" && !announcement.isAcknowledged).at(-1) ?? null,
    [announcements],
  );

  return {
    announcements,
    bannerAnnouncements,
    criticalAnnouncement,
    hasAcknowledgeError: acknowledgeMutation.isError,
    isAcknowledging: acknowledgeMutation.isPending,
    markRead: (id: string) => readMutation.mutate(id),
    // Resolves even on failure so the dialog stays open; the failure is exposed as hasAcknowledgeError.
    acknowledge: (id: string) => acknowledgeMutation.mutateAsync(id).then(() => undefined, () => undefined),
  };
}

export type ActiveAnnouncementsState = ReturnType<typeof useActiveAnnouncements>;
