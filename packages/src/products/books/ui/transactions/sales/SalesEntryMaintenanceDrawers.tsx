import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getDiscountMaintenanceControllerFindOptionsByTypeV1QueryKey } from "@gr8books/frontend/shared/generated/api/discount-maintenance/discount-maintenance";
import { getSalesQuotationItemUpdates } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import type { SalesQuotationItem } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import { DiscountMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/discount-maintenance/DiscountMaintenanceDrawer";
import { ItemMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/item-management/items/form/ItemMaintenanceDrawer";
import type { ItemType } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";

export function SalesEntryMaintenanceDrawers({
  drawer,
  onClose,
  onUpdateEntry,
  requiredItemType,
}: {
  drawer?: { type: "item"; rowId: string } | { type: "discount"; rowId: string };
  onClose: () => void;
  onUpdateEntry: (rowId: string, updates: Partial<SalesQuotationItem>) => void;
  requiredItemType?: ItemType;
}) {
  const queryClient = useQueryClient();
  if (!drawer) return null;
  if (drawer.type === "item") {
    return (
      <ItemMaintenanceDrawer
        requiredItemType={requiredItemType}
        onClose={onClose}
        onCreated={(item) => {
          if (item.status === "Active" && item.sellable) onUpdateEntry(drawer.rowId, getSalesQuotationItemUpdates(item));
          else toast("Only active, sellable items can be selected here.");
          onClose();
        }}
      />
    );
  }
  return (
    <DiscountMaintenanceDrawer
      isOpen
      mode="add"
      transactionType="Sales"
      onClose={onClose}
      onSaved={(discount) => {
        void queryClient.invalidateQueries({ queryKey: getDiscountMaintenanceControllerFindOptionsByTypeV1QueryKey("SALES") });
        if (discount.status === "Active") {
          onUpdateEntry(drawer.rowId, {
            discountMaintenanceId: discount.id,
            discountValueType: discount.discountType,
            discountPercent: discount.discountType === "Percentage" ? discount.amount : 0,
            discountAmount: discount.discountType === "Fixed" ? discount.amount : 0,
          });
        } else toast("Only active discounts can be selected here.");
        onClose();
      }}
    />
  );
}
