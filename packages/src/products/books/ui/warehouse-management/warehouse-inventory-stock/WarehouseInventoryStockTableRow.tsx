import type { Row } from "@tanstack/react-table";
import type { WarehouseModuleRecord } from "@gr8books/frontend/products/books/types/warehouse-management/warehouses/WarehouseModuleTypes";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

type WarehouseInventoryStockTableRowProps = {
	row: Row<WarehouseModuleRecord>;
};

export function WarehouseInventoryStockTableRow({
	row,
}: WarehouseInventoryStockTableRowProps) {
	return (
		<tr className="module-table-row">
			{row.getVisibleCells().map((cell) => (
				<td
					key={cell.id}
					className={`px-4 py-4 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta)}`}
				>
					<WarehouseInventoryStockCellContent
						columnId={cell.column.id}
						record={row.original}
						value={String(cell.getValue() ?? "")}
					/>
				</td>
			))}
		</tr>
	);
}

function WarehouseInventoryStockCellContent({
	columnId,
	record,
	value,
}: {
	columnId: string;
	record: WarehouseModuleRecord;
	value: string;
}) {
	if (columnId === "actions") {
		return <span className="text-xs font-semibold text-darknavy/40">Read only</span>;
	}

	if (columnId === "status") {
		return <ModuleStatusBadge status={record.status} />;
	}

	return value || "-";
}
