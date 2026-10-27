import { Ban, CheckCircle2, Clock3, PackageCheck, XCircle } from "lucide-react";
import type { SalesInvoiceStatus } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function SalesInvoiceStatusBadge({
	status,
}: {
	status: SalesInvoiceStatus;
}) {
	const Icon = statusIconByStatus[status];

	return (
		<span
			className={joinClasses(
				"inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold",
				statusClassNameByStatus[status],
			)}
		>
			<Icon className="h-3.5 w-3.5" aria-hidden="true" />
			{status}
		</span>
	);
}

const statusIconByStatus = {
	Active: CheckCircle2,
	Posted: CheckCircle2,
	Cancelled: Ban,
	Closed: PackageCheck,
	Draft: Clock3,
	Disapproved: XCircle,
	Pending: Clock3,
} satisfies Record<SalesInvoiceStatus, typeof CheckCircle2>;

const statusClassNameByStatus = {
	Active: "bg-citron/25 text-darknavy",
	Posted: "bg-citron/25 text-darknavy",
	Cancelled: "bg-darknavy/10 text-darknavy/70",
	Closed: "bg-skyblue/20 text-darknavy",
	Draft: "bg-offwhite text-darknavy/70",
	Disapproved: "bg-coralpink/15 text-coralpink",
	Pending: "bg-offwhite text-darknavy",
} satisfies Record<SalesInvoiceStatus, string>;
