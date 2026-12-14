"use client";

import type { ReactNode } from "react";
import type { AppDialogProps } from "@gr8books/frontend/shared/types/app/AppDialogTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

const BillingNoticeTargetTypes = {
	Branch: "branch",
	Company: "company",
	CompanyAccess: "company_access",
	Custom: "custom",
	Satellite: "satellite",
	User: "user",
} as const;

export type BillingNoticeTargetType =
	(typeof BillingNoticeTargetTypes)[keyof typeof BillingNoticeTargetTypes];

export type BillingNoticeDialogProps = {
	cancelLabel?: string;
	confirmLabel?: string;
	confirmationPhrase?: string;
	content?: ReactNode;
	contentPosition?: AppDialogProps["contentPosition"];
	description?: ReactNode;
	iconTone?: AppDialogProps["iconTone"];
	maxWidthClassName?: string;
	statusIcon?: ReactNode;
	isOpen: boolean;
	isPending?: boolean;
	pendingLabel?: string;
	targetName?: string;
	targetType?: BillingNoticeTargetType;
	title?: string;
	onCancel: () => void;
	onConfirm: () => void | Promise<void>;
};

export function BillingNoticeDialog({
	cancelLabel = "Cancel",
	confirmLabel,
	confirmationPhrase,
	content,
	contentPosition,
	description,
	iconTone,
	isOpen,
	maxWidthClassName,
	statusIcon,
	isPending = false,
	pendingLabel = "Saving...",
	targetName,
	targetType = BillingNoticeTargetTypes.Custom,
	title,
	onCancel,
	onConfirm,
}: BillingNoticeDialogProps) {
	const resolvedTitle = title ?? getBillingNoticeTitle(targetType);
	const resolvedConfirmationPhrase =
		confirmationPhrase !== undefined
			? confirmationPhrase
			: getBillingNoticeConfirmationPhrase(targetType);
	const resolvedDescription = (
		<BillingNoticeDescription
			confirmationPhrase={resolvedConfirmationPhrase}
			message={
				description ?? getBillingNoticeDescription(targetType, targetName)
			}
		/>
	);
	const resolvedConfirmLabel =
		confirmLabel ?? getBillingNoticeConfirmLabel(targetType);

	return (
		<AppDialog
			isOpen={isOpen}
			isPending={isPending}
			title={resolvedTitle}
			description={resolvedDescription}
			confirmationPhrase={resolvedConfirmationPhrase}
			confirmLabel={resolvedConfirmLabel}
			pendingLabel={pendingLabel}
			cancelLabel={cancelLabel}
			content={content}
			contentPosition={contentPosition}
			iconTone={iconTone}
			maxWidthClassName={maxWidthClassName}
			statusIcon={statusIcon}
			tone="default"
			onCancel={onCancel}
			onConfirm={onConfirm}
		/>
	);
}

function getBillingNoticeTitle(targetType: BillingNoticeTargetType): string {
	switch (targetType) {
		case BillingNoticeTargetTypes.Company:
			return "Create company?";
		case BillingNoticeTargetTypes.User:
			return "Create user?";
		case BillingNoticeTargetTypes.Branch:
			return "Create branch?";
		case BillingNoticeTargetTypes.Satellite:
			return "Create satellite?";
		case BillingNoticeTargetTypes.CompanyAccess:
			return "Add company access?";
		default:
			return "Confirm action?";
	}
}

function getBillingNoticeDescription(
	targetType: BillingNoticeTargetType,
	targetName?: string,
): string {
	const subject = targetName?.trim()
		? targetName.trim()
		: `this ${targetType.replace("_", " ")}`;

	switch (targetType) {
		case BillingNoticeTargetTypes.Company:
			return `Creating ${subject} may affect workspace billing, payments, or deductions.`;
		case BillingNoticeTargetTypes.User:
		case BillingNoticeTargetTypes.Branch:
		case BillingNoticeTargetTypes.Satellite:
			return `Adding ${subject} may affect workspace billing, payments, or deductions.`;
		case BillingNoticeTargetTypes.CompanyAccess:
			return "Adding this user to another company may affect billing, including user access costs, payments, or deductions. Confirm before adding the company assignment.";
		default:
			return `This action for ${subject} may affect workspace billing, payments, or deductions.`;
	}
}

function BillingNoticeDescription({
	confirmationPhrase,
	message,
}: {
	confirmationPhrase?: string;
	message: ReactNode;
}) {
	if (!confirmationPhrase) {
		return message;
	}

	return (
		<>
			{message}
			<span className="mt-3 block rounded-md border border-coralpink/30 bg-coralpink/5 px-3 py-2 text-darknavy">
				To continue, type the exact phrase{" "}
				<strong className="font-bold underline underline-offset-2">
					{confirmationPhrase}
				</strong>{" "}
				in the box below. Typing only &quot;Confirm&quot; will not work.
			</span>
		</>
	);
}

function getBillingNoticeConfirmationPhrase(
	targetType: BillingNoticeTargetType,
): string | undefined {
	switch (targetType) {
		case BillingNoticeTargetTypes.Company:
			return "Confirm Add Company";
		case BillingNoticeTargetTypes.User:
			return "Confirm Add User";
		case BillingNoticeTargetTypes.Branch:
			return "Confirm Add Branch";
		case BillingNoticeTargetTypes.Satellite:
			return "Confirm Add Satellite";
		case BillingNoticeTargetTypes.CompanyAccess:
			return undefined;
		default:
			return undefined;
	}
}

function getBillingNoticeConfirmLabel(
	targetType: BillingNoticeTargetType,
): string {
	switch (targetType) {
		case BillingNoticeTargetTypes.Company:
			return "Save Company";
		case BillingNoticeTargetTypes.User:
			return "Save User";
		case BillingNoticeTargetTypes.Branch:
			return "Save Branch";
		case BillingNoticeTargetTypes.Satellite:
			return "Save Satellite";
		case BillingNoticeTargetTypes.CompanyAccess:
			return "Confirm Add";
		default:
			return "Confirm";
	}
}
