import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getDiscountMaintenanceControllerFindOptionsByTypeV1QueryKey } from "@gr8books/frontend/shared/generated/api/discount-maintenance/discount-maintenance";
import { getSalesQuotationItemUpdates } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { mapServiceToQuotationOption } from "@gr8books/frontend/products/books/data/sales/sales-quotation-services/SalesQuotationServicesData";
import type { SalesQuotationItem } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import { DiscountMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/discount-maintenance/DiscountMaintenanceDrawer";
import { ServicesMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/services-maintenance/ServicesMaintenanceDrawer";
import { ItemMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/item-management/items/form/ItemMaintenanceDrawer";
import type { ItemType } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { ItemActiveStatus } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import { DiscountMaintenanceStatuses } from "@gr8books/frontend/products/books/constants/financial-maintenance/discount-maintenance/DiscountMaintenanceConstants";
import { ServicesMaintenanceStatuses } from "@gr8books/frontend/products/books/constants/financial-maintenance/services-maintenance/ServicesMaintenanceConstants";

export type SalesEntryItemSource = "item-master" | "services-maintenance";

export function SalesEntryMaintenanceDrawers({
  drawer,
  onClose,
  onUpdateEntry,
  requiredItemType,
  itemSource = "item-master",
}: {
  drawer?: { type: "item"; rowId: string } | { type: "discount"; rowId: string };
  onClose: () => void;
  onUpdateEntry: (rowId: string, updates: Partial<SalesQuotationItem>) => void;
  requiredItemType?: ItemType;
  itemSource?: SalesEntryItemSource;
}) {
  const queryClient = useQueryClient();
  if (!drawer) return null;
  if (drawer.type === "item" && itemSource === "services-maintenance") {
    return (
      <ServicesMaintenanceDrawer
        isOpen
        mode="add"
        onClose={onClose}
        onSaved={(service) => {
          if (service.status === ServicesMaintenanceStatuses.Active && service.serviceType === "Sale of Service") {
            onUpdateEntry(drawer.rowId, getSalesQuotationItemUpdates(mapServiceToQuotationOption(service)));
          } else toast("Only active Sale of Service records can be selected here.");
          onClose();
        }}
      />
    );
  }
  if (drawer.type === "item") {
    return (
      <ItemMaintenanceDrawer
        requiredItemType={requiredItemType}
        onClose={onClose}
        onCreated={(item) => {
          if (item.status === ItemActiveStatus && item.sellable) onUpdateEntry(drawer.rowId, getSalesQuotationItemUpdates(item));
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
        if (discount.status === DiscountMaintenanceStatuses.Active) {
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
