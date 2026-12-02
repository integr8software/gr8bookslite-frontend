import type {
	AnnouncementDerivedState,
	MasterAnnouncementResponseDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type MasterAnnouncementRecord = MasterAnnouncementResponseDto;
export type MasterAnnouncementState = AnnouncementDerivedState;
export type MasterAnnouncementSeverity = MasterAnnouncementRecord["severity"];
export type MasterAnnouncementCompanyScope = MasterAnnouncementRecord["companyScope"];
export type MasterAnnouncementRecipientScope = MasterAnnouncementRecord["recipientScope"];

export type MasterAnnouncementPublishMode = "NOW" | "SCHEDULE";

/** Date fields are `YYYY-MM-DDTHH:mm` Asia/Manila wall time, exactly as datetime-local inputs hold them. */
export type MasterAnnouncementFormValues = {
	title: string;
	body: string;
	severity: MasterAnnouncementSeverity;
	companyScope: MasterAnnouncementCompanyScope;
	recipientScope: MasterAnnouncementRecipientScope;
	companyIds: string[];
	publishAt: string;
	expiresAt: string;
};

export type MasterAnnouncementValidationErrors = Partial<
	Record<"title" | "body" | "companyIds" | "publishAt" | "expiresAt", string>
>;

export type MasterAnnouncementFormPageProps = {
	mode: "add" | "edit" | "view";
	recordId?: string;
};
