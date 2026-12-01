import {
  announcementsControllerAcknowledgeV1,
  announcementsControllerFindActiveV1,
  announcementsControllerReadV1,
} from "@gr8books/frontend/shared/generated/api/announcements/announcements";
import type { ActiveAnnouncementDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type ActiveAnnouncement = ActiveAnnouncementDto;

export async function GetActiveAnnouncements() {
  const response = await announcementsControllerFindActiveV1();
  return response.announcements;
}

export async function MarkAnnouncementRead(id: string) {
  return announcementsControllerReadV1(id);
}

export async function AcknowledgeAnnouncement(id: string) {
  return announcementsControllerAcknowledgeV1(id);
}
