import { FileQuestion } from "lucide-react";
import { BillingInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/billing-invoice/BillingInvoiceConstants";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";

export function BillingInvoiceNotFound() {
	return (
		<ModuleNotFound
			actionHref={BillingInvoiceHref}
			actionLabel="Back to Billing Invoice"
			description="The billing invoice record may have been removed or is no longer available."
			icon={<FileQuestion className="h-5 w-5" aria-hidden="true" />}
			title="Billing invoice not found"
			titleAs="h1"
		/>
	);
}

