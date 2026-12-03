import { z } from "zod";
import {
	MasterAnnouncementBodyMaxLength,
	MasterAnnouncementTitleMaxLength,
} from "@gr8books/frontend/platform/constants/master/announcements/MasterAnnouncementConstants";
import type {
	MasterAnnouncementFormValues,
	MasterAnnouncementValidationErrors,
} from "@gr8books/frontend/platform/types/master/announcements/MasterAnnouncementTypes";
import { manilaInputToIso } from "@gr8books/frontend/shared/utils/manila-datetime.util";

export type MasterAnnouncementPublishCheck =
	| { kind: "DRAFT" } // plain draft save: no time relationship to check
	| { kind: "NOW" }
	| { kind: "SCHEDULE" } // publish time comes from values.publishAt
	| { kind: "KEEP"; publishAt: string | null }; // already published and live/expired: existing ISO publish time

/** When publishing, expiry must be after both the publish time and now (server rule, spec section 4). */
export function validateMasterAnnouncementForm(
	values: MasterAnnouncementFormValues,
	{ check, now = new Date() }: { check: MasterAnnouncementPublishCheck; now?: Date },
): { isValid: boolean; errors: MasterAnnouncementValidationErrors } {
	let publishAt: string | null = null;
	let publishAtError: string | undefined;
	if (check.kind === "NOW") publishAt = now.toISOString();
	else if (check.kind === "KEEP") publishAt = check.publishAt;
	else if (check.kind === "SCHEDULE") {
		publishAt = manilaInputToIso(values.publishAt);
		if (!publishAt) publishAtError = "Choose a valid publish date and time.";
	}

	const schema = z
		.object({
			title: z
				.string()
				.trim()
				.min(1, "Title is required.")
				.max(MasterAnnouncementTitleMaxLength, `Title must be at most ${MasterAnnouncementTitleMaxLength} characters.`),
			body: z
				.string()
				.trim()
				.min(1, "Message is required.")
				.max(MasterAnnouncementBodyMaxLength, `Message must be at most ${MasterAnnouncementBodyMaxLength} characters.`),
			companyScope: z.enum(["ALL", "SELECTED"]),
			companyIds: z.array(z.string()),
			expiresAt: z.string().min(1, "Expiry is required."),
		})
		.superRefine((data, ctx) => {
			if (data.companyScope === "SELECTED" && data.companyIds.length === 0) {
				ctx.addIssue({ code: "custom", path: ["companyIds"], message: "Select at least one company." });
			}

			if (!data.expiresAt) return;
			const expiresIso = manilaInputToIso(data.expiresAt);
			if (!expiresIso) {
				ctx.addIssue({ code: "custom", path: ["expiresAt"], message: "Expiry is not a valid date and time." });
			} else if (publishAt) {
				const expiresMs = Date.parse(expiresIso);
				if (expiresMs <= Date.parse(publishAt)) {
					ctx.addIssue({ code: "custom", path: ["expiresAt"], message: "Expiry must be after the publish time." });
				} else if (expiresMs <= now.getTime()) {
					ctx.addIssue({ code: "custom", path: ["expiresAt"], message: "Expiry must be in the future." });
				}
			}
		});

	const errors: MasterAnnouncementValidationErrors = publishAtError ? { publishAt: publishAtError } : {};
	const result = schema.safeParse(values);
	if (!result.success) {
		for (const issue of result.error.issues) {
			const key = issue.path[0] as keyof MasterAnnouncementValidationErrors;
			errors[key] ??= issue.message;
		}
	}

	return { isValid: Object.keys(errors).length === 0, errors };
}
