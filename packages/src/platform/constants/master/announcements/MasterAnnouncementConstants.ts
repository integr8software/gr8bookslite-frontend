import type {
	MasterAnnouncementCompanyScope,
	MasterAnnouncementRecipientScope,
	MasterAnnouncementSeverity,
	MasterAnnouncementState,
} from "@gr8books/frontend/platform/types/master/announcements/MasterAnnouncementTypes";

export const MasterAnnouncementsHref = "/master/announcements";
export const MasterAnnouncementAddHref = "/master/announcements/add";

export function getMasterAnnouncementEditHref(recordId: string): string {
	return `/master/announcements/edit/${recordId}`;
}

export function getMasterAnnouncementViewHref(recordId: string): string {
	return `/master/announcements/view/${recordId}`;
}

export const MasterAnnouncementTitleMaxLength = 160;
export const MasterAnnouncementBodyMaxLength = 2000;

export const MasterAnnouncementSeverityLabels: Record<MasterAnnouncementSeverity, string> = {
	INFO: "Info",
	WARNING: "Warning",
	CRITICAL: "Critical",
};

export const MasterAnnouncementSeverityOptions = [
	{ value: "INFO", label: "Info", description: "Appears in the notification bell." },
	{ value: "WARNING", label: "Warning", description: "Also shows a banner until the user dismisses it." },
	{ value: "CRITICAL", label: "Critical", description: "Blocks the screen until the user acknowledges it." },
] as const satisfies readonly { value: MasterAnnouncementSeverity; label: string; description: string }[];

export const MasterAnnouncementCompanyScopeOptions = [
	{ value: "ALL", label: "All companies", description: "Every company on the platform." },
	{ value: "SELECTED", label: "Selected companies", description: "Only the companies you pick." },
] as const satisfies readonly { value: MasterAnnouncementCompanyScope; label: string; description: string }[];

export const MasterAnnouncementRecipientScopeOptions = [
	{ value: "ALL_ACCOUNTS", label: "All accounts", description: "Every active member of the company." },
	{ value: "ADMINS_ONLY", label: "Company admins only", description: "Only members with the Admin role." },
] as const satisfies readonly { value: MasterAnnouncementRecipientScope; label: string; description: string }[];

export const MasterAnnouncementStateLabels: Record<MasterAnnouncementState, string> = {
	DRAFT: "Draft",
	SCHEDULED: "Scheduled",
	LIVE: "Live",
	EXPIRED: "Expired",
	ARCHIVED: "Archived",
};

export const MasterAnnouncementStateFilterOptions = [
	{ label: "All states", value: "ALL" },
	...(Object.keys(MasterAnnouncementStateLabels) as MasterAnnouncementState[]).map((value) => ({
		label: MasterAnnouncementStateLabels[value],
		value,
	})),
];

export const MasterAnnouncementPaginationStorageKey =
	"gr8booksneo:master:announcements:pagination:v1";
