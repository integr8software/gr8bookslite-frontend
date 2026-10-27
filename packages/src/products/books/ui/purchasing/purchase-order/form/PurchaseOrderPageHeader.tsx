import Link from "next/link";
import { ArrowLeft, FileText, Save } from "lucide-react";
import {
	PurchaseOrderFormPageCopy,
	PurchaseOrderHref,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import type {
	PurchaseOrderFormHeaderProps,
	PurchaseOrderFormMode,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { ModuleTransactionViewActions } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionViewActions";

export function PurchaseOrderFormHeader({
	copyFromRecords,
	isSaving,
	mode,
	onCopyFromSource,
	onPreview,
	onSave,
	recordId,
	values,
}: PurchaseOrderFormHeaderProps) {
	return (
		<ModuleHeader
			variant="panel"
			titleAs="h1"
			title={getTitle(mode, values.transNo)}
			description={PurchaseOrderFormPageCopy[mode].description}
			eyebrow={
				<>
					<FileText className="h-3.5 w-3.5" aria-hidden="true" />
					Purchasing document
				</>
			}
			actions={
				<>
					{mode === "view" ? (
						<ModuleTransactionViewActions
							backHref={PurchaseOrderHref}
							onPreview={onPreview}
							editHref={`${PurchaseOrderHref}/edit/${recordId ?? ""}`}
						/>
					) : (
						<>
							<Link
								href={PurchaseOrderHref}
								className={moduleHeaderActionClassNames.secondary}
							>
								<ArrowLeft className="h-4 w-4" aria-hidden="true" />
								Back
							</Link>
							<ReportPreviewAction onPreview={onPreview} />
							<TransactionCopyFromDropdown
								lockedPartyName={values.vceName}
								records={copyFromRecords}
								restrictToSameParty
								sources={values.copyFromSource ? [values.copyFromSource] : ["Purchase Request", "Canvass"]}
								onApply={onCopyFromSource}
							/>
							<button
								type="button"
								className={moduleHeaderActionClassNames.primary}
								disabled={isSaving}
								onClick={onSave}
							>
								<Save className="h-4 w-4" aria-hidden="true" />
								{isSaving ? "Saving..." : "Save"}
							</button>
						</>
					)}
				</>
			}
		/>
	);
}

function getTitle(mode: PurchaseOrderFormMode, transNo: string) {
	if (mode === "add") return PurchaseOrderFormPageCopy.add.title;
	if (mode === "edit") return `${PurchaseOrderFormPageCopy.edit.title} | ${transNo}`;

	return `${PurchaseOrderFormPageCopy.view.title} | ${transNo}`;
}
