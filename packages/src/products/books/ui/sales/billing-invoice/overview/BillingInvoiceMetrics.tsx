import { getModuleStatusMetricIcon, getModuleStatusMetricIconClassName } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { FileText } from "lucide-react";
import {
	countBillingInvoicesByStatus,
	formatBillingInvoicePercentage,
} from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceData";
import type { BillingInvoiceRecord } from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { BillingInvoiceStatusFilters } from "@gr8books/frontend/products/books/constants/sales/billing-invoice/BillingInvoiceConstants";

export function BillingInvoiceMetrics({
	records,
	onStatusSelect,
	statusFilter,
}: {
	records: BillingInvoiceRecord[];
	onStatusSelect: (status: (typeof BillingInvoiceStatusFilters)[number]) => void;
	statusFilter: string;
}) {
	const postedCount = countBillingInvoicesByStatus(records, "Posted");
	const disapprovedCount = countBillingInvoicesByStatus(records, "Disapproved");
	const pendingCount = countBillingInvoicesByStatus(records, "Pending");
	const draftCount = countBillingInvoicesByStatus(records, "Draft");

	return (
		<ModuleStatisticCards
			compact
			columns="six"
			items={[
				{
					label: "Total",
					value: records.length,
					summary: "All time",
					icon: FileText,
					tone: "violet",
					onClick: () => onStatusSelect("all"),
					isActive: statusFilter === "all",
				},
				{
					label: "Posted",
					value: postedCount,
					summary: formatBillingInvoicePercentage(postedCount, records.length),
					icon: getModuleStatusMetricIcon("Posted"),
					iconClassName: getModuleStatusMetricIconClassName("Posted"),
					tone: "emerald",
					onClick: () => onStatusSelect("Posted"),
					isActive: statusFilter === "Posted",
				},
				{
					label: "For Approval",
					value: pendingCount,
					summary: formatBillingInvoicePercentage(pendingCount, records.length),
					icon: getModuleStatusMetricIcon("Pending"),
					iconClassName: getModuleStatusMetricIconClassName("Pending"),
					tone: "amber",
					onClick: () => onStatusSelect("Pending"),
					isActive: statusFilter === "Pending",
				},
				{
					label: "Draft",
					value: draftCount,
					summary: formatBillingInvoicePercentage(draftCount, records.length),
					icon: getModuleStatusMetricIcon("Draft"),
					iconClassName: getModuleStatusMetricIconClassName("Draft"),
					tone: "blue",
					onClick: () => onStatusSelect("Draft"),
					isActive: statusFilter === "Draft",
				},
				{
					label: "Disapproved",
					value: disapprovedCount,
					summary: formatBillingInvoicePercentage(
						disapprovedCount,
						records.length,
					),
					icon: getModuleStatusMetricIcon("Disapproved"),
					iconClassName: getModuleStatusMetricIconClassName("Disapproved"),
					tone: "red",
					onClick: () => onStatusSelect("Disapproved"),
					isActive: statusFilter === "Disapproved",
				},
				{
					label: "Cancelled",
					value: countBillingInvoicesByStatus(records, "Cancelled"),
					summary: formatBillingInvoicePercentage(countBillingInvoicesByStatus(records, "Cancelled"), records.length),
					icon: getModuleStatusMetricIcon("Cancelled"),
					iconClassName: getModuleStatusMetricIconClassName("Cancelled"),
					tone: "slate",
					onClick: () => onStatusSelect("Cancelled"),
					isActive: statusFilter === "Cancelled",
				},
			]}
		/>
	);
}
