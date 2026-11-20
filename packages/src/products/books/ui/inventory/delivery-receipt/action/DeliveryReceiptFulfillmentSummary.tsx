import { AlertTriangle, CheckCircle2, ClipboardList, PackageCheck, Truck, Timer } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { formatDeliveryReceiptQuantity } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

const QuantityTolerance = 0.000001;

type DeliveryReceiptFulfillmentSummaryProps = {
	hasSalesOrder: boolean;
	orderedQuantity: number;
	previouslyDeliveredQuantity: number;
	thisDeliveryQuantity: number;
	/** Remaining SO qty after this DR (per line, never below zero). */
	remainingQuantity: number;
	/** True when any SO line would go below zero with this DR. */
	isOverDelivered: boolean;
};

/** Section 5: SO fulfillment at a glance, with a Complete / Partial / Exceeds status card. */
export function DeliveryReceiptFulfillmentSummary({
	hasSalesOrder,
	orderedQuantity,
	previouslyDeliveredQuantity,
	thisDeliveryQuantity,
	remainingQuantity,
	isOverDelivered,
}: DeliveryReceiptFulfillmentSummaryProps) {
	const status = !hasSalesOrder
		? null
		: isOverDelivered
			? { label: "Exceeds SO Qty", icon: AlertTriangle, className: "border-coralpink/40 bg-coralpink/15 text-coralpink" }
			: Math.abs(remainingQuantity) <= QuantityTolerance
				? { label: "Complete Delivery", icon: CheckCircle2, className: "border-emerald-300 bg-emerald-50 text-emerald-700" }
				: { label: "Partial Delivery", icon: Timer, className: "border-citron/60 bg-citron/20 text-darknavy" };

	return (
		<TransactionSection number={5} title="Fulfillment Summary" collapsible flush>
			<div className="grid gap-3 p-3 sm:grid-cols-[1fr_auto] sm:p-4">
				<dl className="grid content-start gap-1.5 text-sm text-darknavy">
					<SummaryRow icon={ClipboardList} label="SO Total Qty" value={orderedQuantity} />
					<SummaryRow icon={PackageCheck} label="Previously Delivered Qty" value={previouslyDeliveredQuantity} />
					<SummaryRow icon={Truck} label="This Delivery Qty" value={thisDeliveryQuantity} />
					<SummaryRow
						icon={CheckCircle2}
						label="Remaining Qty"
						value={remainingQuantity}
						emphasis
					/>
				</dl>
				{status ? (
					<div
						role="status"
						className={`flex min-w-36 flex-col items-center justify-center gap-1.5 rounded-lg border px-4 py-3 text-center text-sm font-semibold ${status.className}`}
					>
						<status.icon className="h-7 w-7" aria-hidden="true" />
						{status.label}
					</div>
				) : null}
			</div>
		</TransactionSection>
	);
}

function SummaryRow({
	icon: Icon,
	label,
	value,
	emphasis = false,
}: {
	icon: LucideIcon;
	label: string;
	value: number;
	emphasis?: boolean;
}) {
	return (
		<div className={`flex items-center justify-between gap-3 rounded px-2 py-1 ${emphasis ? "bg-emerald-50 font-semibold" : ""}`}>
			<dt className="flex items-center gap-2">
				<Icon className="h-4 w-4 text-darknavy/60" aria-hidden="true" />
				{label}
			</dt>
			<dd className="tabular-nums">{formatDeliveryReceiptQuantity(value, { showZero: true })}</dd>
		</div>
	);
}
