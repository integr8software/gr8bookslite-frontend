import type { ReactNode } from "react";
import type {
	TransactionType,
	TransactionTypeTableRecord,
	TransactionTypeTableRowProps,
} from "@gr8books/frontend/products/books/types/item-management/inventory-transaction-type/TransactionTypeTypes";
import {
	ModuleTableActionButton,
	ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function TransactionTypeTableRow({
	row,
	onEdit,
	onToggleStatus,
	onView,
}: TransactionTypeTableRowProps) {
	return (
		<tr className="module-table-row">
			{row.getVisibleCells().map((cell) => (
				<TransactionTypeTableCell
					key={cell.id}
					className={getColumnMetaClassName(cell.column.columnDef.meta)}
				>
					<TransactionTypeCellContent
						columnId={cell.column.id}
						transactionType={row.original}
						onEdit={onEdit}
						onToggleStatus={onToggleStatus}
						onView={onView}
					/>
				</TransactionTypeTableCell>
			))}
		</tr>
	);
}

function TransactionTypeCellContent({
	columnId,
	transactionType,
	onEdit,
	onToggleStatus,
	onView,
}: {
	columnId: string;
	transactionType: TransactionTypeTableRecord;
	onEdit: (transactionType: TransactionType) => void;
	onToggleStatus: (transactionType: TransactionType) => void;
	onView: (transactionType: TransactionType) => void;
}) {
	switch (columnId) {
		case "name":
			return <span className="font-semibold text-darknavy">{transactionType.name}</span>;
		case "description":
			return (
				<span className="block truncate text-darknavy" title={transactionType.description}>
					{transactionType.description}
				</span>
			);
		case "moduleLabel":
			return <span className="text-darknavy">{transactionType.moduleLabel}</span>;
		case "accountLabel":
			return <span className="text-darknavy">{transactionType.accountLabel}</span>;
		case "status":
			return <span className="text-darknavy">{transactionType.status}</span>;
		case "createdBy":
			return <span>{transactionType.createdBy || "—"}</span>;
		case "createdAt":
			return formatDateTime(transactionType.createdAt, { emptyValue: "—", locale: "en-US" });
		case "updatedBy":
			return <span>{transactionType.updatedBy || "—"}</span>;
		case "updatedAt":
			return formatDateTime(transactionType.updatedAt, { emptyValue: "—", locale: "en-US" });
		case "actions":
			return (
				<ModuleTableActions className="justify-center">
					<ModuleTableActionButton
						variant="view"
						onClick={() => onView(transactionType)}
						label={`View ${transactionType.name}`}
					/>
					<ModuleTableActionButton
						variant="edit"
						onClick={() => onEdit(transactionType)}
						label={`Edit ${transactionType.name}`}
					/>
					<ModuleTableActionButton
						variant={transactionType.status === "Active" ? "inactive" : "active"}
						onClick={() => onToggleStatus(transactionType)}
						label={`${transactionType.status === "Active" ? "Deactivate" : "Activate"} ${transactionType.name}`}
					/>
				</ModuleTableActions>
			);
		default:
			return null;
	}
}

function TransactionTypeTableCell({
	className = "text-left",
	children,
}: {
	className?: string;
	children: ReactNode;
}) {
	return (
		<td className={`px-4 py-4 align-middle text-sm text-darknavy ${className}`}>
			{children}
		</td>
	);
}
