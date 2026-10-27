import Link from "next/link";
import { ArrowLeft, FileText, Save } from "lucide-react";
import {
	CanvassFormHref,
	CanvassFormPageCopy,
} from "@gr8books/frontend/products/books/constants/purchasing/canvass-form/CanvassFormConstants";
import type {
	CanvassFormFormHeaderProps,
	CanvassFormMode,
} from "@gr8books/frontend/products/books/types/purchasing/canvass-form/CanvassFormTypes";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";

export function CanvassFormFormHeader({
	copyFromRecords,
	isSubmitting = false,
	mode,
	onCopyFromSource,
	onPreview,
	onSubmit,
	recordId,
	values,
}: CanvassFormFormHeaderProps) {
	return (
		<ModuleHeader
			variant="panel"
			titleAs="h1"
			title={getTitle(mode, values.transNo)}
			description={CanvassFormPageCopy[mode].description}
			eyebrow={
				<>
					<FileText className="h-3.5 w-3.5" aria-hidden="true" />
					Purchasing document
				</>
			}
			actions={
				<>
					<Link href={CanvassFormHref} className={moduleHeaderActionClassNames.secondary}>
						<ArrowLeft className="h-4 w-4" aria-hidden="true" />
						Back
					</Link>
					<ReportPreviewAction onPreview={onPreview} />
					{mode === "view" ? (
						<Link
							href={`${CanvassFormHref}/edit/${recordId ?? ""}`}
							className={moduleHeaderActionClassNames.primary}
						>
							<Save className="h-4 w-4" aria-hidden="true" />
							Edit
						</Link>
					) : (
						<>
							<TransactionCopyFromDropdown
								records={copyFromRecords}
								sources={["Purchase Request", "Purchase Order"]}
								onApply={onCopyFromSource}
							/>
							<button
								type="button"
								disabled={isSubmitting}
								onClick={onSubmit}
								className={`${moduleHeaderActionClassNames.primary} disabled:cursor-not-allowed disabled:opacity-60`}
							>
								<Save className="h-4 w-4" aria-hidden="true" />
								{isSubmitting ? "Saving..." : "Save"}
							</button>
						</>
					)}
				</>
			}
		/>
	);
}

function getTitle(mode: CanvassFormMode, transNo: string) {
	if (mode === "add") return CanvassFormPageCopy.add.title;
	if (mode === "edit") return `${CanvassFormPageCopy.edit.title} ${transNo}`;
	return `${CanvassFormPageCopy.view.title} ${transNo}`;
}
