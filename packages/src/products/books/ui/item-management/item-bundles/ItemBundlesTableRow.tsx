import type { Row } from "@tanstack/react-table";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";
import { formatItemBundleComponents } from "@gr8books/frontend/products/books/data/item-management/item-bundles/ItemBundlesData";
import { ItemBundlesHref } from "@gr8books/frontend/products/books/constants/item-management/item-bundles/ItemBundlesConstants";
import type { ItemBundleListRecord } from "@gr8books/frontend/products/books/types/item-management/item-bundles/ItemBundlesTypes";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import {
	ModuleTableActionButton,
	ModuleTableActionLink,
	ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function ItemBundlesTableRow({
	row,
	onStatusChange,
}: {
	row: Row<ItemBundleListRecord>;
	onStatusChange: (row: ItemBundleListRecord) => void;
}) {
	return (
		<tr className="module-table-row border-b border-darknavy/8 last:border-b-0">
			{row.getVisibleCells().map((cell) => (
			<td key={cell.id} className={`px-3 py-3 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta) ?? ""}`}>
				<ItemBundleCellContent columnId={cell.column.id} record={row.original} onStatusChange={onStatusChange} />
			</td>
			))}
		</tr>
	);
}

function ItemBundleCellContent({ columnId, record, onStatusChange }: {
	columnId: string;
	record: ItemBundleListRecord;
	onStatusChange: (record: ItemBundleListRecord) => void;
}) {
	switch (columnId) {
		case "code": return <span className="block truncate font-semibold" title={record.code}>{record.code}</span>;
		case "bundleItem": return <span className="block truncate" title={record.bundleItem}>{record.bundleItem}</span>;
		case "components": {
			const components = formatItemBundleComponents(record.components);
			return <span className="block truncate" title={components}>{components}</span>;
		}
		case "totalCost": return formatCurrency(record.totalCost);
		case "originalSelling": return formatCurrency(record.originalSelling);
		case "bundlePrice": return formatCurrency(record.bundlePrice);
		case "savings": return formatCurrency(record.savings);
		case "status": return <ModuleStatusBadge status={record.status} />;
		case "createdBy": return record.createdBy || "—";
		case "createdAt": return formatDateTime(record.createdAt, { emptyValue: "—", locale: "en-US" });
		case "updatedBy": return record.updatedBy || "—";
		case "updatedAt": return formatDateTime(record.updatedAt, { emptyValue: "—", locale: "en-US" });
		case "actions": return (
				<ModuleTableActions className="justify-center">
					<ModuleTableActionLink
						variant="view"
						href={`${ItemBundlesHref}/view/${record.id}`}
						label={`View ${record.bundleItem}`}
					/>
					<ModuleTableActionLink
						variant="edit"
						href={`${ItemBundlesHref}/edit/${record.id}`}
						label={`Edit ${record.bundleItem}`}
					/>
					<ModuleTableActionButton
						variant={record.status === "Active" ? "inactive" : "active"}
						label={
							record.status === "Active"
								? `Set ${record.bundleItem} inactive`
								: `Set ${record.bundleItem} active`
						}
						onClick={() => onStatusChange(record)}
					/>
				</ModuleTableActions>
		);
		default: return null;
	}
}
