import { CheckCircle2, Clock3, FileText, PackageCheck, XCircle } from "lucide-react";
import {
	countBillingInvoicesByStatus,
	formatBillingInvoicePercentage,
	isBillingInvoiceActiveStatus,
} from "@/app/src/products/accounting/data/sales/billing-invoice/BillingInvoiceData";
import type { BillingInvoiceRecord } from "@/app/src/products/accounting/types/sales/billing-invoice/BillingInvoiceTypes";
import { ModuleStatisticCards } from "@/app/src/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { BillingInvoiceStatusFilters } from "@/app/src/products/accounting/constants/sales/billing-invoice/BillingInvoiceConstants";

export function BillingInvoiceMetrics({
	records,
	onStatusSelect,
	statusFilter,
}: {
	records: BillingInvoiceRecord[];
	onStatusSelect: (status: (typeof BillingInvoiceStatusFilters)[number]) => void;
	statusFilter: string;
}) {
	const activeCount = records.filter((record) =>
		isBillingInvoiceActiveStatus(record.status),
	).length;
	const approvedCount = countBillingInvoicesByStatus(records, "Approved");
	const disapprovedCount = countBillingInvoicesByStatus(records, "Disapproved");
	const pendingCount = countBillingInvoicesByStatus(records, "Pending");
	const closedCount = countBillingInvoicesByStatus(records, "Closed");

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
					summary: formatBillingInvoicePercentage(activeCount, records.length),
					icon: CheckCircle2,
					iconClassName: "bg-emerald-50 text-emerald-700",
				},
				{
					label: "Pending",
					value: pendingCount,
					summary: formatBillingInvoicePercentage(pendingCount, records.length),
					icon: Clock3,
					iconClassName: "bg-offwhite text-darknavy",
					onClick: () => onStatusSelect("Pending"),
					isActive: statusFilter === "Pending",
				},
				{
					label: "Approved",
					value: approvedCount,
					summary: formatBillingInvoicePercentage(approvedCount, records.length),
					icon: CheckCircle2,
					iconClassName: "bg-citron/25 text-darknavy",
					onClick: () => onStatusSelect("Approved"),
					isActive: statusFilter === "Approved",
				},
				{
					label: "Disapproved",
					value: disapprovedCount,
					summary: formatBillingInvoicePercentage(
						disapprovedCount,
						records.length,
					),
					icon: XCircle,
					iconClassName: "bg-coralpink/15 text-coralpink",
					onClick: () => onStatusSelect("Disapproved"),
					isActive: statusFilter === "Disapproved",
				},
				{
					label: "Closed",
					value: closedCount,
					summary: formatBillingInvoicePercentage(closedCount, records.length),
					icon: PackageCheck,
					iconClassName: "bg-skyblue/15 text-skyblue",
					onClick: () => onStatusSelect("Closed"),
					isActive: statusFilter === "Closed",
				},
			]}
		/>
	);
}
