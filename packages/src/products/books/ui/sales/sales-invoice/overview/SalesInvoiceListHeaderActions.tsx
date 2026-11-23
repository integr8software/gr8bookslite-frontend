"use client";

import Link from "next/link";
import { Download, ListOrdered, Plus, Upload } from "lucide-react";
import { SalesInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import {
	ModuleActionMenu,
	type ModuleActionMenuItem,
} from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function SalesInvoiceListHeaderActions({ onOpenNumberRegister }: { onOpenNumberRegister: () => void }) {
	const overflowItems: ModuleActionMenuItem[] = [
		{ icon: ListOrdered, label: "Number Register", onSelect: onOpenNumberRegister, type: "button" },
		...SalesInvoiceListOverflowItems,
	];
	return (
		<>
			<div className="flex lg:hidden">
				<ModuleActionMenu
					className="[&>button]:h-10 [&>button]:w-10"
					items={overflowItems}
					label="Sales Invoice list actions"
				/>
			</div>
			<div className="hidden items-center gap-2 lg:flex">
				<button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onOpenNumberRegister}>
					<ListOrdered className="h-4 w-4" aria-hidden="true" />
					Number Register
				</button>
				<button type="button" className={moduleHeaderActionClassNames.secondary}>
					<Upload className="h-4 w-4" aria-hidden="true" />
					Upload
				</button>
				<button type="button" className={moduleHeaderActionClassNames.secondary}>
					<Download className="h-4 w-4" aria-hidden="true" />
					Export
				</button>
			</div>
			<Link
				href={`${SalesInvoiceHref}/add`}
				className={moduleHeaderActionClassNames.primary}
			>
				<Plus className="h-4 w-4" aria-hidden="true" />
				Start New Sales Invoice
			</Link>
		</>
	);
}

const SalesInvoiceListOverflowItems = [
	{
		icon: Upload,
		label: "Upload",
		onSelect: () => undefined,
		type: "button",
	},
	{
		icon: Download,
		label: "Export",
		onSelect: () => undefined,
		type: "button",
	},
] satisfies ModuleActionMenuItem[];
