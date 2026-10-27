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
import {
	getCoreRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	useReactTable,
	type ColumnDef,
	type PaginationState,
	type SortingState,
} from "@tanstack/react-table";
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
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

import type { MasterSubscriberBranchTableColumnKey, MasterSubscriberUserTableColumnKey } from "./MasterSubscriberManagementCompanyPage";
import { getToneClassName } from "./MasterSubscriberManagementDataParts";

export function Panel({
	actions,
	children,
	description,
	icon: Icon,
	stackHeader = false,
	title,
	titleAddon,
}: {
	actions?: ReactNode;
	children: ReactNode;
	description?: string;
	icon?: LucideIcon;
	stackHeader?: boolean;
	title: string;
	titleAddon?: ReactNode;
}) {
	return (
		<section className="@container min-w-0 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm shadow-darknavy/5 xl:p-5">
			<div
				className={joinClasses(
					"mb-5 flex flex-col gap-3",
					!stackHeader && "sm:flex-row sm:items-start sm:justify-between",
				)}
			>
				<div className="min-w-0">
					<div className="flex items-center gap-2">
						{Icon ? (
							<span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-700">
								<Icon className="h-5 w-5" aria-hidden="true" />
							</span>
						) : null}
						<h2 className="text-base font-semibold text-darknavy">
							{title}
						</h2>
						{titleAddon}
					</div>
					{description ? (
						<p className="mt-1 text-xs font-semibold text-darknavy/60">
							{description}
						</p>
					) : null}
				</div>
				{actions ? (
					<div className={joinClasses("min-w-0", stackHeader && "w-full")}>
						{actions}
					</div>
				) : null}
			</div>
			{children}
		</section>
	);
}

export function CompactMetric({
	helper,
	icon: Icon,
	label,
	tone,
	value,
}: {
	helper?: string;
	icon: LucideIcon;
	label: string;
	tone: "blue" | "emerald" | "orange" | "purple";
	value: string;
}) {
	return (
		<div className="flex min-w-0 items-center gap-4 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm shadow-darknavy/5">
			<span
				className={joinClasses(
					"flex h-12 w-12 items-center justify-center rounded-lg",
					getToneClassName(tone),
				)}
			>
				<Icon className="h-6 w-6" aria-hidden="true" />
			</span>
			<span className="min-w-0">
				<span className="block text-sm font-semibold text-darknavy/65">
					{label}
				</span>
				<span className="mt-1 flex flex-wrap items-end gap-3 text-3xl font-bold leading-none text-darknavy">
					{value}
					{helper ? (
						<span
							className={joinClasses(
								"pb-1 text-sm",
								tone === "orange"
									? "text-orange-600"
									: tone === "blue"
										? "text-blue-700"
										: "text-emerald-700",
							)}
						>
							{helper}
						</span>
					) : null}
				</span>
			</span>
		</div>
	);
}

export const CompanyEditInputClassName =
	"h-11 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-semibold text-darknavy shadow-sm shadow-darknavy/5 outline-none transition placeholder:text-darknavy/35 focus:border-[rgb(var(--skyblue-rgb)/0.45)] focus:ring-4 focus:ring-[rgb(var(--skyblue-rgb)/0.16)]";

export const CompanyEditTextAreaClassName =
	"min-h-32 w-full resize-y rounded-lg border border-darknavy/10 bg-white px-3 py-3 text-sm font-semibold leading-6 text-darknavy shadow-sm shadow-darknavy/5 outline-none transition placeholder:text-darknavy/35 focus:border-[rgb(var(--skyblue-rgb)/0.45)] focus:ring-4 focus:ring-[rgb(var(--skyblue-rgb)/0.16)]";

export function CompanyEditField({
	children,
	label,
}: {
	children: ReactNode;
	label: string;
}) {
	return (
		<label className="grid gap-2">
			<span className="text-sm font-semibold text-darknavy/62">{label}</span>
			{children}
		</label>
	);
}

export function CompanyEditTaxpayerTypeToggle({
	onChange,
	value,
}: {
	onChange: (value: MasterSubscriberManagementTaxpayerType) => void;
	value: MasterSubscriberManagementTaxpayerType;
}) {
	const isIndividual = value === "individual";

	return (
		<div>
			<p className="mb-2 block text-sm font-semibold text-darknavy/62">
				Taxpayer Type
			</p>
			<div className="flex overflow-hidden rounded-lg border border-darknavy/10">
				<button
					type="button"
					aria-pressed={isIndividual}
					onClick={() => onChange("individual")}
					className={joinClasses(
						"flex-1 py-3 text-sm font-semibold transition",
						isIndividual
							? "bg-darknavy text-white"
							: "bg-white text-darknavy hover:bg-offwhite",
					)}
				>
					Individual
				</button>
				<button
					type="button"
					aria-pressed={!isIndividual}
					onClick={() => onChange("non-individual")}
					className={joinClasses(
						"flex-1 border-l border-darknavy/10 py-3 text-sm font-semibold transition",
						!isIndividual
							? "bg-darknavy text-white"
							: "bg-white text-darknavy hover:bg-offwhite",
					)}
				>
					Non-Individual
				</button>
			</div>
		</div>
	);
}

export function DetailRow({
	label,
	link = false,
	value,
}: {
	label: string;
	link?: boolean;
	value: ReactNode;
}) {
	return (
		<div className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
			<span className="text-sm font-semibold text-darknavy/62">{label}</span>
			<span
				className={joinClasses(
					"text-sm font-bold text-darknavy",
					link && "text-[var(--skyblue)]",
				)}
			>
				{value}
			</span>
		</div>
	);
}

export function IconDetail({
	icon: Icon,
	label,
	value,
}: {
	icon: LucideIcon;
	label: string;
	value: ReactNode;
}) {
	return (
		<div className="grid grid-cols-[2.75rem_1fr] gap-3 border-b border-darknavy/10 pb-4">
			<span className="flex h-10 w-10 items-center justify-center rounded-lg bg-skyblue/12 text-[var(--skyblue)]">
				<Icon className="h-5 w-5" aria-hidden="true" />
			</span>
			<span>
				<span className="block text-sm font-semibold text-darknavy/62">
					{label}
				</span>
				<span className="mt-1 block text-sm font-bold text-darknavy">
					{value}
				</span>
			</span>
		</div>
	);
}

export function UsageCount({
	helper,
	icon: Icon,
	label,
	tone,
	value,
}: {
	helper: string;
	icon: LucideIcon;
	label: string;
	tone: "blue" | "emerald" | "orange" | "purple";
	value: string;
}) {
	return (
		<div className="grid grid-cols-[3rem_1fr] gap-4">
			<span
				className={joinClasses(
					"flex h-12 w-12 items-center justify-center rounded-full",
					getToneClassName(tone),
				)}
			>
				<Icon className="h-5 w-5" aria-hidden="true" />
			</span>
			<div>
				<div className="flex items-center justify-between gap-3 text-sm font-bold text-darknavy">
					<span>{label}</span>
					<span className="text-xl leading-none">{value}</span>
				</div>
				<p className="mt-2 text-xs font-semibold text-darknavy/58">
					{helper}
				</p>
			</div>
		</div>
	);
}

export function UsageMeter({
	colorClassName,
	icon: Icon,
	label,
	percent,
	value,
}: {
	colorClassName: string;
	icon: LucideIcon;
	label: string;
	percent: number;
	value: string;
}) {
	return (
		<div className="grid grid-cols-[3rem_1fr] gap-4">
			<span className="flex h-12 w-12 items-center justify-center rounded-full bg-darknavy/5 text-darknavy">
				<Icon className="h-5 w-5" aria-hidden="true" />
			</span>
			<div>
				<div className="flex items-center justify-between gap-3 text-sm font-bold text-darknavy">
					<span>{label}</span>
					<span>{value}</span>
				</div>
				<ProgressBar colorClassName={colorClassName} percent={percent} />
				<p className="mt-2 text-right text-xs font-bold text-darknavy/65">
					{percent}%
				</p>
			</div>
		</div>
	);
}

export function SmallButton({
	children,
	className,
	icon: Icon,
	type = "button",
	...props
}: {
	icon?: LucideIcon;
} & ComponentPropsWithoutRef<"button">) {
	return (
		<button
			{...props}
			type={type}
			className={joinClasses(
				"inline-flex h-10 items-center justify-center gap-2 rounded-md border border-darknavy/10 bg-white px-4 text-sm font-bold text-[var(--skyblue)] shadow-sm shadow-darknavy/5 transition hover:bg-skyblue/10",
				className,
			)}
		>
			{Icon ? <Icon className="h-4 w-4" aria-hidden="true" /> : null}
			{children}
		</button>
	);
}

export function IconButton({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
	return (
		<button
			type="button"
			className="flex h-9 w-9 items-center justify-center rounded-md border border-darknavy/10 bg-white text-[var(--skyblue)] transition hover:bg-skyblue/10"
			aria-label={label}
		>
			<Icon className="h-4 w-4" aria-hidden="true" />
		</button>
	);
}

export function ProgressBar({
	colorClassName,
	percent,
}: {
	colorClassName: string;
	percent: number;
}) {
	return (
		<span className="mt-3 block h-2 rounded-full bg-darknavy/10">
			<span
				className={joinClasses("block h-2 rounded-full", colorClassName)}
				style={{ width: `${percent}%` }}
			/>
		</span>
	);
}

export function BillingCard({
	children,
	icon: Icon,
	title,
	value,
	valueClassName,
}: {
	children?: ReactNode;
	icon: LucideIcon;
	title: string;
	value: string;
	valueClassName?: string;
}) {
	return (
		<section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm shadow-darknavy/5">
			<div className="flex items-start gap-3">
				<span className="flex h-11 w-11 items-center justify-center rounded-lg bg-purple-500/12 text-purple-700">
					<Icon className="h-5 w-5" aria-hidden="true" />
				</span>
				<div className="min-w-0">
					<h2 className="text-sm font-bold text-darknavy">{title}</h2>
					<p
						className={joinClasses(
							"mt-4 text-xl font-bold text-darknavy",
							valueClassName,
						)}
					>
						{value}
					</p>
				</div>
			</div>
			{children}
		</section>
	);
}

export function InlineStat({
	label,
	strong = false,
	value,
	valueClassName,
}: {
	label: string;
	strong?: boolean;
	value: ReactNode;
	valueClassName?: string;
}) {
	return (
		<div className="flex items-center justify-between gap-3">
			<span className={joinClasses("font-semibold text-darknavy/65", strong && "text-darknavy")}>
				{label}
			</span>
			<span className={joinClasses("font-bold text-darknavy", valueClassName)}>
				{value}
			</span>
		</div>
	);
}

export function PaidBadge() {
	return (
		<span className="inline-flex rounded-md bg-emerald-500/14 px-2 py-1 text-xs font-bold text-emerald-700">
			Paid
		</span>
	);
}

export function InvoiceStatusBadge({
	status,
}: {
	status: MasterSubscriberManagementInvoiceRecord["status"];
}) {
	return (
		<span
			className={joinClasses(
				"inline-flex rounded-md px-2 py-1 text-xs font-bold",
				status === "Paid"
					? "bg-emerald-500/14 text-emerald-700"
					: "bg-orange-500/14 text-orange-700",
			)}
		>
			{status}
		</span>
	);
}

export function EnabledBadge() {
	return (
		<span className="inline-flex rounded-md bg-emerald-500/14 px-2 py-1 text-xs font-bold text-emerald-700">
			Enabled
		</span>
	);
}

export function HistoryStatus({ value }: { value: string }) {
	return (
		<span
			className={joinClasses(
				"inline-flex rounded-md px-2 py-1 text-xs font-bold",
				value === "Active"
					? "bg-emerald-500/14 text-emerald-700"
					: "bg-skyblue/12 text-blue-700",
			)}
		>
			{value}
		</span>
	);
}

export function InfoIcon() {
	return <Info className="h-4 w-4 text-[var(--skyblue)]" aria-hidden="true" />;
}

export function createActionColumn<TRecord>(
	header: string,
	className: string,
): ColumnDef<TRecord> {
	return {
		id: "actions",
		header,
		enableSorting: false,
		meta: { className },
	};
}

export function createBranchColumn(
	key: MasterSubscriberBranchTableColumnKey,
	header: string,
	className: string,
): ColumnDef<MasterSubscriberManagementBranchRecord> {
	return {
		accessorKey: key,
		header,
		sortingFn: "alphanumeric",
		meta: { className },
	};
}

export function createUserColumn(
	key: MasterSubscriberUserTableColumnKey,
	header: string,
	className: string,
): ColumnDef<MasterSubscriberManagementUserRecord> {
	if (key === "branchAccess") {
		return {
			id: key,
			accessorFn: (user) => user.branchAccess.join(", "),
			header,
			sortingFn: "alphanumeric",
			meta: { className },
		};
	}

	if (key === "lastActive") {
		return {
			id: key,
			accessorFn: (user) =>
				`${user.lastActiveDate} ${user.lastActiveTime}`.trim(),
			header,
			sortingFn: "alphanumeric",
			meta: { className },
		};
	}

	return {
		accessorKey: key,
		header,
		sortingFn: "alphanumeric",
		meta: { className },
	};
}

