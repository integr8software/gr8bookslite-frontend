import { SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import type { SalesOrderRecord } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";
import { ModuleTableActionLink, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function SalesOrderRecordActions({ record }: { record: SalesOrderRecord }) {
  return (
    <ModuleTableActions className="justify-center">
      <ModuleTableActionLink href={`${SalesOrderHref}/view/${record.id}`} label={`View ${record.transNo}`} variant="view" />
      <ModuleTableActionLink href={`${SalesOrderHref}/edit/${record.id}`} label={`Edit ${record.transNo}`} variant="edit" />
    </ModuleTableActions>
  );
}
