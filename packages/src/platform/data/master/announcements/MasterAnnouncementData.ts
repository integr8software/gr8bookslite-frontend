import type {
	CreateMasterAnnouncementDto,
	UpdateMasterAnnouncementDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
	MasterAnnouncementFormValues,
	MasterAnnouncementRecord,
} from "@gr8books/frontend/platform/types/master/announcements/MasterAnnouncementTypes";
import { isoToManilaInput, manilaInputToIso } from "@gr8books/frontend/shared/utils/manila-datetime.util";

export const InitialMasterAnnouncementFormValues: MasterAnnouncementFormValues = {
	title: "",
	body: "",
	severity: "INFO",
	companyScope: "ALL",
	recipientScope: "ALL_ACCOUNTS",
	companyIds: [],
	publishAt: "",
	expiresAt: "",
};

export function mapMasterAnnouncementToFormValues(record: MasterAnnouncementRecord): MasterAnnouncementFormValues {
	return {
		title: record.title,
		body: record.body,
		severity: record.severity,
		companyScope: record.companyScope,
		recipientScope: record.recipientScope,
		companyIds: record.companyIds.map(String),
		publishAt: isoToManilaInput(record.publishAt),
		expiresAt: isoToManilaInput(record.expiresAt),
	};
}

/** Callers validate first, so the expiry conversion cannot fail. */
export function buildMasterAnnouncementPayload(
	values: MasterAnnouncementFormValues,
): CreateMasterAnnouncementDto {
	return {
		title: values.title.trim(),
		body: values.body.trim(),
		severity: values.severity,
		companyScope: values.companyScope,
		recipientScope: values.recipientScope,
		companyIds: values.companyScope === "SELECTED" ? values.companyIds.map(Number) : [],
		expiresAt: manilaInputToIso(values.expiresAt) ?? values.expiresAt,
	};
}

export function buildMasterAnnouncementUpdatePayload(
	values: MasterAnnouncementFormValues,
	includePublishAt: boolean,
): UpdateMasterAnnouncementDto {
	const publishAt = includePublishAt ? manilaInputToIso(values.publishAt) : null;

	return { ...buildMasterAnnouncementPayload(values), ...(publishAt ? { publishAt } : {}) };
}

export function getMasterAnnouncementAudienceSummary(record: MasterAnnouncementRecord): string {
	const companies =
		record.companyScope === "ALL"
			? "All companies"
			: `${record.companyIds.length} ${record.companyIds.length === 1 ? "company" : "companies"}`;

	return `${companies} · ${record.recipientScope === "ADMINS_ONLY" ? "Admins only" : "All accounts"}`;
}

export function formatMasterAnnouncementDateTime(iso: string | null): string {
	if (!iso) return "—";

	return new Date(iso).toLocaleString("en-PH", {
		timeZone: "Asia/Manila",
		dateStyle: "medium",
		timeStyle: "short",
	});
}
