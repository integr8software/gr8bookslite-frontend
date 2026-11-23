import { ChevronRight, FileText, Info } from "lucide-react";

type DeliveryReceiptNextActionProps = {
	isDisabled?: boolean;
	onCreateSalesInvoice: () => void;
};

/** "Next Action" panel next to section 8: the SI action is kept for the accounting-only DR. */
export function DeliveryReceiptNextAction({ isDisabled = false, onCreateSalesInvoice }: DeliveryReceiptNextActionProps) {
	return (
		<section aria-labelledby="delivery-receipt-next-action" className="grid content-start gap-3 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm">
			<h2 id="delivery-receipt-next-action" className="text-base font-semibold text-darknavy">
				Next Action
			</h2>
			<p className="flex gap-2 text-sm text-darknavy/80">
				<Info className="mt-0.5 h-4 w-4 shrink-0 text-skyblue" aria-hidden="true" />
				After approval, you can create a Sales Invoice based on this Delivery Receipt.
			</p>
			<button
				type="button"
				disabled={isDisabled}
				onClick={onCreateSalesInvoice}
				className="flex items-center justify-between gap-2 rounded-md bg-skyblue px-4 py-3 text-sm font-semibold text-white transition hover:bg-skyblue/90 disabled:cursor-not-allowed disabled:opacity-60"
			>
				<span className="flex items-center gap-2">
					<FileText className="h-4 w-4" aria-hidden="true" />
					Create Sales Invoice
				</span>
				<ChevronRight className="h-4 w-4" aria-hidden="true" />
			</button>
		</section>
	);
}
