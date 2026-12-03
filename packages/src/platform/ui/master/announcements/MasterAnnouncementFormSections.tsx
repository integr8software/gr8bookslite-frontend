"use client";

import { Building2, CalendarClock, Megaphone } from "lucide-react";
import {
	MasterAnnouncementBodyMaxLength,
	MasterAnnouncementCompanyScopeOptions,
	MasterAnnouncementRecipientScopeOptions,
	MasterAnnouncementSeverityOptions,
	MasterAnnouncementTitleMaxLength,
} from "@gr8books/frontend/platform/constants/master/announcements/MasterAnnouncementConstants";
import type { useMasterAnnouncementFormPage } from "@gr8books/frontend/platform/hooks/master/announcements/useMasterAnnouncementFormPage";
import { MasterDefaultRoleCompanySelector } from "@gr8books/frontend/platform/ui/master/default-roles/MasterDefaultRoleCompanySelector";
import { AppRadioGroup } from "@gr8books/frontend/shared/ui/form-controls/AppRadioGroup";
import { ModuleFormField, ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

type SectionProps = Pick<
	ReturnType<typeof useMasterAnnouncementFormPage>,
	"companies" | "errors" | "formValues" | "isDraft" | "isReadonly" | "publishMode" | "setField" | "setPublishMode" | "state"
>;

const TextAreaClassName =
	"w-full rounded-lg border border-darknavy/10 bg-white p-3 text-sm text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/60 focus:ring-4 focus:ring-skyblue/10 disabled:bg-darknavy/[0.03]";

function SectionCard({ icon: Icon, title, description, children }: {
	icon: typeof Megaphone;
	title: string;
	description: string;
	children: React.ReactNode;
}) {
	return (
		<section className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-xs">
			<div className="flex items-center gap-2.5 border-b border-darknavy/10 pb-3">
				<span className="flex h-8 w-8 items-center justify-center rounded-md bg-darknavy/6 text-darknavy">
					<Icon className="h-4 w-4" aria-hidden="true" />
				</span>
				<div>
					<h2 className="text-base font-semibold text-darknavy">{title}</h2>
					<p className="text-xs text-darknavy/55">{description}</p>
				</div>
			</div>
			<div className="mt-4 grid gap-4">{children}</div>
		</section>
	);
}

export function MasterAnnouncementFormSections({
	companies,
	errors,
	formValues,
	isDraft,
	isReadonly,
	publishMode,
	setField,
	setPublishMode,
	state,
}: SectionProps) {
	const canEditPublishAt = !isReadonly && (state === "SCHEDULED" || (isDraft && publishMode === "SCHEDULE"));

	return (
		<div className="grid gap-6">
			<SectionCard icon={Megaphone} title="Message" description="What users see in the notification bell, banner, or modal.">
				<ModuleFormField label="Title" required error={errors.title} htmlFor="announcement-title">
					<input
						id="announcement-title"
						type="text"
						disabled={isReadonly}
						maxLength={MasterAnnouncementTitleMaxLength}
						value={formValues.title}
						onChange={(e) => setField("title", e.target.value)}
						className={ModuleInputDefaultClassName}
					/>
				</ModuleFormField>
				<ModuleFormField
					label="Message"
					required
					error={errors.body}
					helper={`Plain text. ${formValues.body.length}/${MasterAnnouncementBodyMaxLength}`}
					htmlFor="announcement-body"
				>
					<textarea
						id="announcement-body"
						rows={5}
						disabled={isReadonly}
						maxLength={MasterAnnouncementBodyMaxLength}
						value={formValues.body}
						onChange={(e) => setField("body", e.target.value)}
						className={TextAreaClassName}
					/>
				</ModuleFormField>
				<div>
					<p className="mb-2 text-sm font-semibold text-darknavy">Severity</p>
					<AppRadioGroup
						name="announcement-severity"
						value={formValues.severity}
						readOnly={isReadonly}
						onChange={(value) => setField("severity", value)}
						options={MasterAnnouncementSeverityOptions}
						className="grid gap-3 md:grid-cols-3"
					/>
				</div>
			</SectionCard>

			<SectionCard icon={Building2} title="Audience" description="Which companies and which members receive this announcement.">
				<div>
					<p className="mb-2 text-sm font-semibold text-darknavy">Companies</p>
					<AppRadioGroup
						name="announcement-company-scope"
						value={formValues.companyScope}
						readOnly={isReadonly}
						onChange={(value) => setField("companyScope", value)}
						options={MasterAnnouncementCompanyScopeOptions}
					/>
				</div>
				{formValues.companyScope === "SELECTED" ? (
					<MasterDefaultRoleCompanySelector
						companies={companies}
						disabled={isReadonly}
						error={errors.companyIds}
						selectedCompanyIds={formValues.companyIds}
						onChange={(ids) => setField("companyIds", ids)}
					/>
				) : null}
				<div>
					<p className="mb-2 text-sm font-semibold text-darknavy">Recipients</p>
					<AppRadioGroup
						name="announcement-recipient-scope"
						value={formValues.recipientScope}
						readOnly={isReadonly}
						onChange={(value) => setField("recipientScope", value)}
						options={MasterAnnouncementRecipientScopeOptions}
					/>
				</div>
			</SectionCard>

			<SectionCard
				icon={CalendarClock}
				title="Schedule"
				description="Times are Asia/Manila (UTC+8). Publish now or pick a go-live time; an expiry is always required."
			>
				{isDraft && !isReadonly ? (
					<AppRadioGroup
						name="announcement-publish-mode"
						value={publishMode}
						onChange={setPublishMode}
						options={[
							{ value: "NOW", label: "Publish now", description: "Goes live as soon as you publish." },
							{ value: "SCHEDULE", label: "Schedule", description: "Goes live at the publish time below." },
						]}
					/>
				) : null}
				<div className="grid gap-4 sm:grid-cols-2">
					{isDraft && publishMode === "NOW" ? null : (
						<ModuleFormField label="Publish at" error={errors.publishAt} htmlFor="announcement-publish-at">
							<input
								id="announcement-publish-at"
								type="datetime-local"
								disabled={!canEditPublishAt}
								value={formValues.publishAt}
								onChange={(e) => setField("publishAt", e.target.value)}
								className={ModuleInputDefaultClassName}
							/>
						</ModuleFormField>
					)}
					<ModuleFormField label="Expires at" required error={errors.expiresAt} htmlFor="announcement-expires-at">
						<input
							id="announcement-expires-at"
							type="datetime-local"
							disabled={isReadonly}
							value={formValues.expiresAt}
							onChange={(e) => setField("expiresAt", e.target.value)}
							className={ModuleInputDefaultClassName}
						/>
					</ModuleFormField>
				</div>
			</SectionCard>
		</div>
	);
}
