import Link from "next/link";
import {
	ArrowLeft,
	Building2,
	CheckCircle2,
	CircleOff,
	Edit3,
	Save,
} from "lucide-react";
import {
	PartyManagementActionCopy,
	PartyManagementHref,
	PartyManagementParentLabel,
} from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import type {
	PartyInformationActionHeaderProps,
} from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { ModuleDraftDiscardAction } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function PartyInformationActionHeader({
	canSave = true,
	hasDiscardableChanges = false,
	editHref,
	isReadonly,
	mode,
	nextStatus,
	onBack,
	onDiscardChanges,
	onSave,
	onStatusChange,
}: PartyInformationActionHeaderProps) {
	const copy = PartyManagementActionCopy[mode];
	const StatusIcon = nextStatus === "Inactive" ? CircleOff : CheckCircle2;
	const statusLabel =
		nextStatus === "Inactive" ? "Set as Inactive" : "Set as Active";

	return (
		<ModuleHeader
			variant="panel"
			titleAs="h1"
			title={copy.title}
			description={copy.description}
			className="w-full"
			actionsClassName="max-w-full justify-start md:ml-auto md:self-end md:justify-end lg:self-auto"
			eyebrow={
				<>
					<Building2 className="h-3.5 w-3.5" aria-hidden="true" />
					{PartyManagementParentLabel}
				</>
			}
			actions={
				<>
					{mode === "view" ? (
						<Link
							href={PartyManagementHref}
							className={moduleHeaderActionClassNames.secondary}
						>
							<ArrowLeft className="h-4 w-4" aria-hidden="true" />
							Back
						</Link>
					) : null}
					{mode === "view" && editHref ? (
						<Link
							href={editHref}
							className={moduleHeaderActionClassNames.secondary}
						>
							<Edit3 className="h-4 w-4" aria-hidden="true" />
							Edit
						</Link>
					) : null}
					{nextStatus && onStatusChange ? (
						<button
							type="button"
							onClick={onStatusChange}
							className={
								nextStatus === "Inactive"
									? moduleHeaderActionClassNames.danger
									: moduleHeaderActionClassNames.secondary
							}
						>
							<StatusIcon className="h-4 w-4" aria-hidden="true" />
							{statusLabel}
						</button>
					) : null}
					{mode !== "view" && onBack ? (
						<button
							type="button"
							onClick={onBack}
							className={moduleHeaderActionClassNames.secondary}
						>
							<ArrowLeft className="h-4 w-4" aria-hidden="true" />
							Back
						</button>
					) : null}
					{mode !== "view" && onDiscardChanges ? (
						<ModuleDraftDiscardAction hasChanges={hasDiscardableChanges} href={PartyManagementHref} mode={mode} onDiscard={onDiscardChanges} />
					) : null}
					{!isReadonly ? (
						<button
							type="button"
							onClick={onSave}
							disabled={!canSave}
							className={`${moduleHeaderActionClassNames.primary} disabled:cursor-not-allowed disabled:opacity-45`}
						>
							<Save className="h-4 w-4" aria-hidden="true" />
							Save Party
						</button>
					) : null}
				</>
			}
		/>
	);
}
