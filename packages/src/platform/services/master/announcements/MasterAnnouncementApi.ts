import type {
	AnnouncementDerivedState,
	CreateMasterAnnouncementDto,
	MasterAnnouncementResponseDto,
	PublishMasterAnnouncementDto,
	UpdateMasterAnnouncementDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
	masterAnnouncementsControllerArchiveV1,
	masterAnnouncementsControllerCreateV1,
	masterAnnouncementsControllerGetV1,
	masterAnnouncementsControllerListV1,
	masterAnnouncementsControllerPublishV1,
	masterAnnouncementsControllerRemoveV1,
	masterAnnouncementsControllerUnpublishV1,
	masterAnnouncementsControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/master-announcements/master-announcements";

// Thin wrappers so hooks never import the generated client directly.
export const fetchMasterAnnouncements = (state?: AnnouncementDerivedState) =>
	masterAnnouncementsControllerListV1(state ? { state } : undefined);

export const fetchMasterAnnouncementById = (id: string) => masterAnnouncementsControllerGetV1(id);

export const createMasterAnnouncementApi = (payload: CreateMasterAnnouncementDto) =>
	masterAnnouncementsControllerCreateV1(payload);

export const updateMasterAnnouncementApi = (id: string, payload: UpdateMasterAnnouncementDto) =>
	masterAnnouncementsControllerUpdateV1(id, payload);

export const publishMasterAnnouncementApi = (id: string, payload: PublishMasterAnnouncementDto = {}) =>
	masterAnnouncementsControllerPublishV1(id, payload);

export const unpublishMasterAnnouncementApi = (id: string): Promise<MasterAnnouncementResponseDto> =>
	masterAnnouncementsControllerUnpublishV1(id);

export const archiveMasterAnnouncementApi = (id: string): Promise<MasterAnnouncementResponseDto> =>
	masterAnnouncementsControllerArchiveV1(id);

export const deleteMasterAnnouncementApi = (id: string) => masterAnnouncementsControllerRemoveV1(id);
