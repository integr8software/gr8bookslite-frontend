import { getModuleStatusMetricIcon, getModuleStatusMetricIconClassName } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { FileText } from "lucide-react";
import {
	countSalesInvoicesByStatus,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceStatusData";
import { formatSalesInvoicePercentage } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFormatters";
import type { SalesInvoiceRecord } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { SalesInvoiceStatusFilters } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";

export function SalesInvoiceMetrics({
	records,
	onStatusSelect,
	statusFilter,
}: {
	records: SalesInvoiceRecord[];
	onStatusSelect: (status: (typeof SalesInvoiceStatusFilters)[number]) => void;
	statusFilter: string;
}) {
	const postedCount = countSalesInvoicesByStatus(records, "Posted");
	const pendingCount = countSalesInvoicesByStatus(records, "Pending");
	const disapprovedCount = countSalesInvoicesByStatus(records, "Disapproved");
	const draftCount = countSalesInvoicesByStatus(records, "Draft");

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
					summary: formatSalesInvoicePercentage(postedCount, records.length),
					icon: getModuleStatusMetricIcon("Posted"),
					iconClassName: getModuleStatusMetricIconClassName("Posted"),
					tone: "emerald",
					onClick: () => onStatusSelect("Posted"),
					isActive: statusFilter === "Posted",
				},
				{
					label: "For Approval",
					value: pendingCount,
					summary: formatSalesInvoicePercentage(pendingCount, records.length),
					icon: getModuleStatusMetricIcon("Pending"),
					iconClassName: getModuleStatusMetricIconClassName("Pending"),
					tone: "amber",
					onClick: () => onStatusSelect("Pending"),
					isActive: statusFilter === "Pending",
				},
				{
					label: "Draft",
					value: draftCount,
					summary: formatSalesInvoicePercentage(draftCount, records.length),
					icon: getModuleStatusMetricIcon("Draft"),
					iconClassName: getModuleStatusMetricIconClassName("Draft"),
					tone: "blue",
					onClick: () => onStatusSelect("Draft"),
					isActive: statusFilter === "Draft",
				},
				{
					label: "Disapproved",
					value: disapprovedCount,
					summary: formatSalesInvoicePercentage(disapprovedCount, records.length),
					icon: getModuleStatusMetricIcon("Disapproved"),
					iconClassName: getModuleStatusMetricIconClassName("Disapproved"),
					tone: "red",
					onClick: () => onStatusSelect("Disapproved"),
					isActive: statusFilter === "Disapproved",
				},
				{
					label: "Cancelled",
					value: countSalesInvoicesByStatus(records, "Cancelled"),
					summary: formatSalesInvoicePercentage(countSalesInvoicesByStatus(records, "Cancelled"), records.length),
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
