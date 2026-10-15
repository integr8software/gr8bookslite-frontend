import { SalesOrderHref } from "@/app/src/products/accounting/constants/sales/sales-order/SalesOrderConstants";
import type { SalesOrderRecord } from "@/app/src/products/accounting/types/sales/sales-order/SalesOrderTypes";
import { ModuleTableActionLink, ModuleTableActions } from "@/app/src/shared/ui/modules/record-list-tables/ModuleTableActions";

export function SalesOrderRecordActions({ record }: { record: SalesOrderRecord }) {
  return (
    <ModuleTableActions className="justify-center">
      <ModuleTableActionLink href={`${SalesOrderHref}/view/${record.id}`} label={`View ${record.transNo}`} variant="view" />
      <ModuleTableActionLink href={`${SalesOrderHref}/edit/${record.id}`} label={`Edit ${record.transNo}`} variant="edit" />
    </ModuleTableActions>
  );
}
