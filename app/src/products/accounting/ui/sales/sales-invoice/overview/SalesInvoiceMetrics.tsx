import { CheckCircle2, Clock3, FileText, PackageCheck, XCircle } from "lucide-react";
import {
	countSalesInvoicesByStatus,
	isSalesInvoiceActiveStatus,
} from "@/app/src/products/accounting/data/sales/sales-invoice/SalesInvoiceStatusData";
import { formatSalesInvoicePercentage } from "@/app/src/products/accounting/data/sales/sales-invoice/SalesInvoiceFormatters";
import type { SalesInvoiceRecord } from "@/app/src/products/accounting/types/sales/sales-invoice/SalesInvoiceTypes";
import { ModuleStatisticCards } from "@/app/src/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { SalesInvoiceStatusFilters } from "@/app/src/products/accounting/constants/sales/sales-invoice/SalesInvoiceConstants";

export function SalesInvoiceMetrics({
	records,
	onStatusSelect,
	statusFilter,
}: {
	records: SalesInvoiceRecord[];
	onStatusSelect: (status: (typeof SalesInvoiceStatusFilters)[number]) => void;
	statusFilter: string;
}) {
	const activeCount = records.filter((record) =>
		isSalesInvoiceActiveStatus(record.status),
	).length;
	const approvedCount = countSalesInvoicesByStatus(records, "Approved");
	const pendingCount = countSalesInvoicesByStatus(records, "Pending");
	const disapprovedCount = countSalesInvoicesByStatus(records, "Disapproved");
	const draftCount = countSalesInvoicesByStatus(records, "Draft");
	const closedCount = countSalesInvoicesByStatus(records, "Closed");

	return (
		<ModuleStatisticCards
			className="2xl:grid-cols-6"
			items={[
				{
					label: "Total Invoices",
					value: records.length,
					summary: "All time",
					icon: FileText,
					iconClassName: "bg-skyblue/20 text-skyblue",
					onClick: () => onStatusSelect("all"),
					isActive: statusFilter === "all",
				},
				{
					label: "Active",
					value: activeCount,
					summary: formatSalesInvoicePercentage(activeCount, records.length),
					icon: CheckCircle2,
					iconClassName: "bg-emerald-50 text-emerald-700",
				},
				{
					label: "Pending",
					value: pendingCount,
					summary: formatSalesInvoicePercentage(pendingCount, records.length),
					icon: Clock3,
					iconClassName: "bg-offwhite text-darknavy",
					onClick: () => onStatusSelect("Pending"),
					isActive: statusFilter === "Pending",
				},
				{
					label: "Approved",
					value: approvedCount,
					summary: formatSalesInvoicePercentage(approvedCount, records.length),
					icon: CheckCircle2,
					iconClassName: "bg-citron/25 text-darknavy",
					onClick: () => onStatusSelect("Approved"),
					isActive: statusFilter === "Approved",
				},
				{
					label: "Draft",
					value: draftCount,
					summary: formatSalesInvoicePercentage(draftCount, records.length),
					icon: Clock3,
					iconClassName: "bg-darknavy/10 text-darknavy",
					onClick: () => onStatusSelect("Draft"),
					isActive: statusFilter === "Draft",
				},
				{
					label: "Disapproved",
					value: disapprovedCount,
					summary: formatSalesInvoicePercentage(disapprovedCount, records.length),
					icon: XCircle,
					iconClassName: "bg-coralpink/15 text-coralpink",
					onClick: () => onStatusSelect("Disapproved"),
					isActive: statusFilter === "Disapproved",
				},
				{
					label: "Closed",
					value: closedCount,
					summary: formatSalesInvoicePercentage(closedCount, records.length),
					icon: PackageCheck,
					iconClassName: "bg-skyblue/15 text-skyblue",
					onClick: () => onStatusSelect("Closed"),
					isActive: statusFilter === "Closed",
				},
			]}
		/>
	);
}
