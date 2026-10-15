import {
  ItemActiveStatus,
  ItemsHref,
} from "@/app/src/products/accounting/constants/item-management/items/ItemManagementConstants";
import type { ItemRecord } from "@/app/src/products/accounting/types/item-management/items/ItemManagementTypes";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@/app/src/shared/ui/modules/record-list-tables/ModuleTableActions";

type ItemRecordActionsProps = {
  item: ItemRecord;
  onStatusChange: (item: ItemRecord) => void;
};

export function ItemRecordActions({ item, onStatusChange }: ItemRecordActionsProps) {
  return (
    <ModuleTableActions className="!justify-center">
      <ModuleTableActionLink
        variant="view"
        href={`${ItemsHref}/view/${item.id}`}
        label={`View ${item.name}`}
      />
      <ModuleTableActionLink
        variant="edit"
        href={`${ItemsHref}/edit/${item.id}`}
        label={`Edit ${item.name}`}
      />
      <ModuleTableActionButton
        variant={item.status === ItemActiveStatus ? "inactive" : "active"}
        onClick={() => onStatusChange(item)}
        label={item.status === ItemActiveStatus ? `Set ${item.name} inactive` : `Reactivate ${item.name}`}
      />
    </ModuleTableActions>
  );
}
