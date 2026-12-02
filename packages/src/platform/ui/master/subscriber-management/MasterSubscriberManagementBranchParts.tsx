"use client";

import {
	useMemo,
	useState,
	type ChangeEvent,
	type ComponentPropsWithoutRef,
	type FormEvent,
	type InputHTMLAttributes,
	type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
	ArrowRight,
	Building2,
	CalendarDays,
	Check,
	CheckCircle2,
	CircleOff,
	CreditCard,
	Database,
	Download,
	Edit3,
	ExternalLink,
	FileText,
	Folder,
	GitBranch,
	Info,
	Mail,
	MapPin,
	MoreVertical,
	Plus,
	Save,
	Search,
	Send,
	Tag,
	Trash2,
	ToggleLeft,
	ToggleRight,
	Upload,
	Users,
	X,
	type LucideIcon,
} from "lucide-react";
import {
	MasterSubscriberManagementBranchStatusOptions,
	MasterSubscriberManagementActiveBranchStatus,
	MasterSubscriberManagementBranchTypeOptions,
	MasterSubscriberManagementCompanySections,
	MasterSubscriberManagementSubscriptionPlanOptions,
	MasterSubscriberManagementUserStatusOptions,
	type MasterSubscriberManagementSubscriptionBillingCycle,
	type MasterSubscriberManagementSubscriptionPlanOption,
	getMasterSubscriberManagementBranchAddHref,
	getMasterSubscriberManagementBranchEditHref,
	getMasterSubscriberManagementCompanyInformationEditHref,
	getMasterSubscriberManagementSectionHref,
	getMasterSubscriberManagementUserAddHref,
	getMasterSubscriberManagementUserEditHref,
	getMasterSubscriberManagementUserViewHref,
} from "@gr8books/frontend/platform/constants/master/subscriber-management/MasterSubscriberManagementConstants";
import {
	DefaultPhilippineContactNumber,
	FormatPhilippineContactNumber,
	PhilippineContactNumberPlaceholder,
} from "@gr8books/frontend/shared/data/contact/ContactData";
import { FormatTinNumber } from "@gr8books/frontend/shared/data/tax/TaxData";
import {
	createMasterSubscriberManagementBranchFormValues,
	createMasterSubscriberManagementCompanyUsers,
	MasterSubscriberManagementActivities,
	MasterSubscriberManagementInvoices,
	MasterSubscriberManagementStorageBranches,
	MasterSubscriberManagementStorageBreakdown,
	getMasterSubscriberManagementPromotionUsage,
	getMasterSubscriberManagementCompaniesForSubscriber,
	getMasterSubscriberManagementCompany,
	getMasterSubscriberManagementSubscriber,
} from "@gr8books/frontend/platform/data/master/subscriber-management/MasterSubscriberManagementData";
import type {
	MasterSubscriberManagementBranchFormErrors,
	MasterSubscriberManagementBranchFormValues,
	MasterSubscriberManagementBranchRecord,
	MasterSubscriberManagementBranchStatus,
	MasterSubscriberManagementBranchType,
	MasterSubscriberManagementCompanyRecord,
	MasterSubscriberManagementCompanySection,
	MasterSubscriberManagementCompanyStatus,
	MasterSubscriberManagementInvoiceRecord,
	MasterSubscriberManagementTaxpayerType,
	MasterSubscriberManagementUserRecord,
	MasterSubscriberManagementUserStatus,
} from "@gr8books/frontend/platform/types/master/subscriber-management/MasterSubscriberManagementTypes";
import { validateMasterSubscriberManagementBranchForm } from "@gr8books/frontend/platform/validations/master/subscriber-management/MasterSubscriberManagementValidation";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function MasterSubscriberBranchDrawer({
	branch,
	branches,
	company,
	isOpen,
	mode,
	recordId,
}: {
	branch?: MasterSubscriberManagementBranchRecord;
	branches: MasterSubscriberManagementBranchRecord[];
	company: MasterSubscriberManagementCompanyRecord;
	isOpen: boolean;
	mode: "add" | "edit";
	recordId: string;
}) {
	const router = useRouter();
	const backHref = getMasterSubscriberManagementSectionHref(
		recordId,
		"branches",
		company.id,
	);
	const formId = `master-subscriber-${company.id}-branch-${mode}-form`;
	const [values, setValues] =
		useState<MasterSubscriberManagementBranchFormValues>(() =>
			createMasterSubscriberManagementBranchFormValues(
				company,
				branches,
				branch,
			),
		);
	const [errors, setErrors] =
		useState<MasterSubscriberManagementBranchFormErrors>({});
	const mainBranchOptions = branches.filter(
		(currentBranch) => currentBranch.isMain && currentBranch.id !== branch?.id,
	);
	const isMissingEditBranch = mode === "edit" && !branch;
	const drawerTitle =
		mode === "edit"
			? branch
				? `Edit ${branch.name}`
				: "Edit Branch"
			: "Add Branch";

	function closeDrawer() {
		router.push(backHref);
	}

	function updateField<
		Key extends keyof MasterSubscriberManagementBranchFormValues,
	>(
		field: Key,
		value: MasterSubscriberManagementBranchFormValues[Key],
	) {
		setValues((current) => {
			const nextValues = {
				...current,
				[field]: value,
			};

			if (field === "type") {
				const nextType = value as MasterSubscriberManagementBranchType;

				nextValues.isMain = nextType === "Head Office";
				nextValues.linkedMainBranchId =
					nextType === "Satellite"
						? current.linkedMainBranchId || mainBranchOptions[0]?.id || ""
						: "";
			}

			return nextValues;
		});
		setErrors((current) => ({ ...current, [field]: undefined }));
	}

	function handleInputChange(
		event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
	) {
		const field =
			event.target.name as keyof MasterSubscriberManagementBranchFormValues;
		const value =
			field === "tin"
				? FormatTinNumber(event.target.value)
				: field === "contactNumber"
					? FormatPhilippineContactNumber(event.target.value)
					: event.target.value;

		updateField(
			field,
			value as MasterSubscriberManagementBranchFormValues[typeof field],
		);
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		const nextErrors = validateMasterSubscriberManagementBranchForm(values);

		setErrors(nextErrors);

		if (Object.keys(nextErrors).length > 0) {
			return;
		}

		closeDrawer();
	}

	return (
		<ModuleDrawer
			description={`${company.name} / ${mode === "edit" ? "Update branch details" : "Create a branch record"}`}
			eyebrow="Subscriber branch management"
			footer={
				<div className="flex flex-col justify-end gap-2 sm:flex-row">
					<button
						type="button"
						onClick={closeDrawer}
						className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-darknavy/10 bg-white px-4 text-sm font-bold text-darknavy/70 shadow-sm shadow-darknavy/5 transition hover:bg-skyblue/10"
					>
						<X className="h-4 w-4" aria-hidden="true" />
						Cancel
					</button>
					<button
						type="submit"
						form={formId}
						disabled={isMissingEditBranch}
						className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[var(--skyblue)] bg-[var(--skyblue)] px-4 text-sm font-bold text-white shadow-sm shadow-[rgb(var(--skyblue-rgb)/0.18)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
					>
						<Save className="h-4 w-4" aria-hidden="true" />
						{mode === "edit" ? "Save Changes" : "Save Branch"}
					</button>
				</div>
			}
			isOpen={isOpen}
			maxWidthClassName="max-w-3xl"
			onClose={closeDrawer}
			title={drawerTitle}
		>
			{isMissingEditBranch ? (
				<div className="p-6">
					<div className="rounded-lg border border-dashed border-darknavy/15 bg-offwhite/60 p-5 text-sm font-semibold text-darknavy/60">
						The selected branch is not available for this company.
					</div>
				</div>
			) : (
				<form
					id={formId}
					onSubmit={handleSubmit}
					className="grid gap-6 p-6"
				>
					<SubscriberBranchFormSection title="Company">
						<SubscriberBranchTextField
							isReadonly
							label="Company"
							value={company.name}
						/>
						<SubscriberBranchSelectField
							label="Status"
							name="status"
							options={MasterSubscriberManagementBranchStatusOptions}
							value={values.status}
							onChange={(value) =>
								updateField(
									"status",
									value as MasterSubscriberManagementBranchStatus,
								)
							}
						/>
					</SubscriberBranchFormSection>
					<SubscriberBranchFormSection title="Branch">
						<SubscriberBranchSelectField
							label="Branch Type"
							name="type"
							options={MasterSubscriberManagementBranchTypeOptions}
							value={values.type}
							onChange={(value) =>
								updateField(
									"type",
									value as MasterSubscriberManagementBranchType,
								)
							}
						/>
						<SubscriberBranchTextField
							error={errors.name}
							label="Name"
							name="name"
							required
							value={values.name}
							onChange={handleInputChange}
						/>
						<SubscriberBranchTextField
							error={errors.tin}
							inputMode="numeric"
							label="TIN"
							maxLength={17}
							name="tin"
							required
							value={values.tin}
							onChange={handleInputChange}
						/>
						<SubscriberBranchSelectField
							error={errors.linkedMainBranchId}
							isReadonly={values.type !== "Satellite"}
							label="Linked Main Branch"
							name="linkedMainBranchId"
							options={[
								{ label: "No linked branch", value: "" },
								...mainBranchOptions.map((currentBranch) => ({
									label: currentBranch.name,
									value: currentBranch.id,
								})),
							]}
							value={values.linkedMainBranchId}
							onChange={(value) =>
								updateField("linkedMainBranchId", value)
							}
						/>
						<label className="flex min-h-11 items-center gap-3 rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-semibold text-darknavy/70 shadow-sm">
							<input
								type="checkbox"
								checked={values.isMain}
								disabled={values.type === "Satellite"}
								onChange={(event) =>
									updateField("isMain", event.target.checked)
								}
								className="h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/20"
							/>
							Main branch
						</label>
					</SubscriberBranchFormSection>
					<SubscriberBranchFormSection title="Contact">
						<SubscriberBranchTextField
							error={errors.email}
							label="Email"
							name="email"
							required
							type="email"
							value={values.email}
							onChange={handleInputChange}
						/>
						<SubscriberBranchTextField
							error={errors.contactNumber}
							inputMode="numeric"
							label="Contact Number"
							maxLength={16}
							name="contactNumber"
							required
							type="tel"
							value={values.contactNumber}
							onChange={handleInputChange}
							onFocus={() => {
								if (!values.contactNumber) {
									updateField(
										"contactNumber",
										DefaultPhilippineContactNumber,
									);
								}
							}}
							placeholder={PhilippineContactNumberPlaceholder}
						/>
					</SubscriberBranchFormSection>
					<SubscriberBranchTextAreaField
						error={errors.address}
						label="Address"
						name="address"
						required
						value={values.address}
						onChange={handleInputChange}
					/>
				</form>
			)}
		</ModuleDrawer>
	);
}

export const SubscriberBranchControlClassName =
	"h-11 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-semibold text-darknavy shadow-sm shadow-darknavy/5 outline-none transition placeholder:text-darknavy/35 focus:border-[rgb(var(--skyblue-rgb)/0.45)] focus:ring-4 focus:ring-[rgb(var(--skyblue-rgb)/0.16)] disabled:cursor-not-allowed disabled:bg-offwhite disabled:text-darknavy/45";

export function SubscriberBranchFormSection({
	children,
	title,
}: {
	children: ReactNode;
	title: string;
}) {
	return (
		<section className="grid gap-4 border-b border-darknavy/10 pb-6 last:border-b-0 last:pb-0">
			<h2 className="text-sm font-semibold uppercase text-darknavy/45">
				{title}
			</h2>
			<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				{children}
			</div>
		</section>
	);
}

export function SubscriberBranchTextField({
	error,
	inputMode,
	isReadonly = false,
	label,
	maxLength,
	name,
	placeholder,
	required = false,
	type = "text",
	value,
	onChange,
	onFocus,
}: {
	error?: string;
	inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
	isReadonly?: boolean;
	label: string;
	maxLength?: number;
	name?: keyof MasterSubscriberManagementBranchFormValues;
	placeholder?: string;
	required?: boolean;
	type?: InputHTMLAttributes<HTMLInputElement>["type"];
	value: string;
	onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
	onFocus?: () => void;
}) {
	return (
		<label className="grid gap-2">
			<span className="text-sm font-semibold text-darknavy/62">
				{label}
			</span>
			<input
				aria-invalid={Boolean(error)}
				disabled={isReadonly}
				inputMode={inputMode}
				maxLength={maxLength}
				name={name}
				onChange={onChange}
				onFocus={onFocus}
				placeholder={placeholder}
				required={required}
				type={type}
				value={value}
				className={SubscriberBranchControlClassName}
			/>
			<FieldError message={error} />
		</label>
	);
}

export function SubscriberBranchSelectField({
	error,
	isReadonly = false,
	label,
	name,
	options,
	value,
	onChange,
}: {
	error?: string;
	isReadonly?: boolean;
	label: string;
	name?: keyof MasterSubscriberManagementBranchFormValues;
	options: readonly (string | { label: string; value: string })[];
	value: string;
	onChange?: (value: string) => void;
}) {
	const resolvedOptions = options.map((option) =>
		typeof option === "string" ? { label: option, value: option } : option,
	);

	return (
		<label className="grid gap-2">
			<span className="text-sm font-semibold text-darknavy/62">
				{label}
			</span>
			<select
				aria-invalid={Boolean(error)}
				disabled={isReadonly || resolvedOptions.length === 0}
				name={name}
				onChange={(event) => onChange?.(event.target.value)}
				value={value}
				className={joinClasses(
					SubscriberBranchControlClassName,
					"app-select-control",
				)}
			>
				{resolvedOptions.length === 0 ? (
					<option value="">No options</option>
				) : null}
				{resolvedOptions.map((option) => (
					<option key={option.value} value={option.value}>
						{option.label}
					</option>
				))}
			</select>
			<FieldError message={error} />
		</label>
	);
}

export function SubscriberBranchTextAreaField({
	error,
	label,
	name,
	required = false,
	value,
	onChange,
}: {
	error?: string;
	label: string;
	name?: keyof MasterSubscriberManagementBranchFormValues;
	required?: boolean;
	value: string;
	onChange?: (event: ChangeEvent<HTMLTextAreaElement>) => void;
}) {
	return (
		<label className="grid gap-2">
			<span className="text-sm font-semibold text-darknavy/62">
				{label}
			</span>
			<textarea
				aria-invalid={Boolean(error)}
				className={joinClasses(SubscriberBranchControlClassName, "min-h-28 py-3")}
				name={name}
				onChange={onChange}
				required={required}
				rows={4}
				value={value}
			/>
			<FieldError message={error} />
		</label>
	);
}

export function FieldError({ message }: { message?: string }) {
	if (!message) {
		return null;
	}

	return <span className="text-xs font-semibold text-coralpink">{message}</span>;
}

