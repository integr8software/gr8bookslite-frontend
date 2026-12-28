import {
	FormatPhilippineContactNumber,
	PhilippineContactNumberPlaceholder,
} from "@gr8books/frontend/shared/data/contact/ContactData";
import type {
	WorkspaceCompanyUserFormErrors,
	WorkspaceCompanyUserFormValues,
	WorkspaceUserAccountType,
} from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { WorkspaceUserAccountTypeOptions } from "@gr8books/frontend/platform/constants/workspace/WorkspaceCompanyConstants";
import {
	WorkspaceManagementField,
	WorkspaceManagementFieldClassName,
	WorkspaceManagementSection,
} from "@gr8books/frontend/platform/ui/workspace/WorkspaceManagementForm";

export function WorkspaceUserDetailsSection({
	errors,
	isEmailReadonly,
	isReadonly,
	isSharedAccount = false,
	showAccountType = false,
	values,
	onAccountTypeChange,
	onRequireAcceptanceChange,
	onUpdateField,
}: {
	errors: WorkspaceCompanyUserFormErrors;
	isEmailReadonly: boolean;
	isReadonly: boolean;
	/** The account also belongs to another workspace, so name and contact are read-only here. */
	isSharedAccount?: boolean;
	/** Add mode only: lets the admin choose between a new account and an existing one. */
	showAccountType?: boolean;
	values: WorkspaceCompanyUserFormValues;
	onAccountTypeChange?: (accountType: WorkspaceUserAccountType) => void;
	onRequireAcceptanceChange?: (requireAcceptance: boolean) => void;
	onUpdateField: (field: keyof WorkspaceCompanyUserFormValues, value: string) => void;
}) {
	const accountType = values.accountType ?? "new";
	const isExistingAccount = showAccountType && accountType === "existing";
	const isProfileReadonly = isReadonly || isSharedAccount;

	return (
		<WorkspaceManagementSection
			title="User Details"
			description={
				isExistingAccount
					? "They'll keep their own name and contact details, and get an email about it."
					: "Admins can update the user's name and contact number. Pending invite emails can be corrected before activation."
			}
		>
			{showAccountType ? (
				<div
					role="radiogroup"
					aria-label="Account type"
					className="mb-4 inline-flex rounded-lg border border-darknavy/10 bg-offwhite p-1"
				>
					{WorkspaceUserAccountTypeOptions.map((option) => {
						const isSelected = option.value === accountType;

						return (
							<button
								key={option.value}
								type="button"
								role="radio"
								aria-checked={isSelected}
								onClick={() => onAccountTypeChange?.(option.value)}
								className={`rounded-md px-4 py-2 text-sm font-semibold transition ${
									isSelected
										? "bg-white text-darknavy shadow-sm"
										: "text-darknavy/55 hover:text-darknavy"
								}`}
							>
								{option.label}
							</button>
						);
					})}
				</div>
			) : null}
			<div className="grid gap-4 lg:grid-cols-2">
				{isExistingAccount ? null : (
					<WorkspaceManagementField label="Full Name" error={errors.name} required>
						<input
							value={values.name}
							onChange={(event) => onUpdateField("name", event.target.value)}
							readOnly={isProfileReadonly}
							className={WorkspaceManagementFieldClassName}
						/>
					</WorkspaceManagementField>
				)}
				<WorkspaceManagementField label="Email" error={errors.email} required>
					<input
						type="email"
						value={values.email}
						onChange={(event) => onUpdateField("email", event.target.value)}
						readOnly={isReadonly || isEmailReadonly}
						className={WorkspaceManagementFieldClassName}
					/>
				</WorkspaceManagementField>
				{isExistingAccount ? null : (
					<WorkspaceManagementField label="Contact No." error={errors.contactNumber}>
						<input
							type="tel"
							inputMode="numeric"
							maxLength={16}
							value={values.contactNumber}
							onChange={(event) =>
								onUpdateField(
									"contactNumber",
									FormatPhilippineContactNumber(event.target.value),
								)
							}
							readOnly={isProfileReadonly}
							className={WorkspaceManagementFieldClassName}
							placeholder={PhilippineContactNumberPlaceholder}
						/>
					</WorkspaceManagementField>
				)}
			</div>
			{isExistingAccount ? (
				<label className="mt-4 flex cursor-pointer items-start gap-3">
					<input
						type="checkbox"
						checked={Boolean(values.requireAcceptance)}
						onChange={(event) => onRequireAcceptanceChange?.(event.target.checked)}
						className="mt-0.5 h-5 w-5 rounded border-darknavy/25 text-skyblue focus:ring-skyblue/25"
					/>
					<span>
						<span className="block text-sm font-semibold text-darknavy">Require them to accept an invitation</span>
						<span className="mt-0.5 block text-xs text-darknavy/60">
							They join only after accepting from their notifications. The user seat is used, and any fee charged, when the
							invitation is sent. The fee isn&apos;t refunded automatically if they decline.
						</span>
					</span>
				</label>
			) : null}
			{isSharedAccount && !isReadonly ? (
				<p className="mt-2 text-xs font-medium text-darknavy/50">
					Name and contact number: Managed by the account owner
				</p>
			) : null}
		</WorkspaceManagementSection>
	);
}
