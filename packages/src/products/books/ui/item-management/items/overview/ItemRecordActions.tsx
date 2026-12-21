import Link from "next/link";
import { CheckCircle2, CircleOff, Edit3 } from "lucide-react";
import { ItemActiveStatus } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import { createItemHref } from "@gr8books/frontend/products/books/data/item-management/items/ItemHrefData";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";

type ItemRecordActionsProps = {
  isBasicView: boolean;
  item: ItemRecord;
  onStatusChange: (item: ItemRecord) => void;
};

export function ItemRecordActions({ isBasicView, item, onStatusChange }: ItemRecordActionsProps) {
  return (
    <div className="flex items-center justify-center gap-1.5">
      <Link
        className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-xs font-semibold text-skyblue hover:bg-skyblue/5"
        href={createItemHref(`/view/${item.id}`, isBasicView)}
      >
        View
      </Link>
      <ModuleActionMenu
        label={`More actions for ${item.name}`}
        items={[
          { type: "link", label: "Edit", href: createItemHref(`/edit/${item.id}`, isBasicView), icon: Edit3 },
          {
            type: "button",
            label: item.status === ItemActiveStatus ? "Deactivate" : "Activate",
            icon: item.status === ItemActiveStatus ? CircleOff : CheckCircle2,
            tone: item.status === ItemActiveStatus ? "danger" : "default",
            onSelect: () => onStatusChange(item),
          },
        ]}
      />
    </div>
  );
}
