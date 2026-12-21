"use client";

import { Package } from "lucide-react";
import { useState, type ReactNode } from "react";
import { ItemInactiveStatus, ItemsFormPageCopy } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import { useItemsFormPage } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemsFormPage";
import type { ItemFormErrors, ItemFormValues } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { useAppDialogFormSubmit } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppDialogFormSubmit";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";
import { ItemActionButtons } from "@gr8books/frontend/products/books/ui/item-management/items/form/ItemActionButtons";
import { ItemNotFound } from "@gr8books/frontend/products/books/ui/item-management/items/form/ItemNotFound";
import { BasicInformation } from "@gr8books/frontend/products/books/ui/item-management/items/tabs/BasicInformation";
import { Inventory } from "@gr8books/frontend/products/books/ui/item-management/items/tabs/Inventory";
import { Pricing } from "@gr8books/frontend/products/books/ui/item-management/items/tabs/Pricing";
import { Suppliers } from "@gr8books/frontend/products/books/ui/item-management/items/tabs/Suppliers";
import { Variations } from "@gr8books/frontend/products/books/ui/item-management/items/tabs/Variations";

const ItemsFormId = "items-form";

const BasicItemDescriptions = {
  add: "Create a basic item with the fields used by purchasing and sales transactions.",
  edit: "Update item information, pricing, and tax details.",
  view: "Review item information, pricing, and tax details.",
} as const;

type ItemFormTabId = "item-information" | "variations" | "pricing-tax" | "inventory" | "suppliers";

type ItemFormTab = {
  badge?: number;
  content: ReactNode;
  id: ItemFormTabId;
  label: string;
};

export function ItemsFormPage() {
  const page = useItemsFormPage();
  const copy = ItemsFormPageCopy[page.mode];
  const { isBasicItem } = page;
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ItemFormTabId>("item-information");
  const {
    closeDialog: closeSaveDialog,
    isConfirmSubmitPending,
    submitFromDialog,
  } = useAppDialogFormSubmit({
    formId: ItemsFormId,
    isDialogOpen: isSaveDialogOpen,
    isSubmitting: page.isMutating,
    onDialogOpenChange: setIsSaveDialogOpen,
  });

  if (page.needsRecord && page.isLoading) return <p role="status">Loading item…</p>;

  if (page.needsRecord && !page.existingItem) {
    return <ItemNotFound />;
  }

  const itemFieldsProps = {
    categoryOptions: page.categoryOptions,
    defaultAccountEntries: page.defaultAccountEntries,
    errors: page.errors,
    isReadonly: page.isReadonly,
    isItemCodeReadonly: page.isItemCodeReadonly,
    responsibilityCenterOptions: page.responsibilityCenterOptions,
    taxTreatmentOptions: page.taxTreatmentOptions,
    uomOptions: page.uomOptions,
    values: page.values,
    warehouseOptions: page.warehouseOptions,
    onAddTag: page.addTag,
    onFieldChange: page.updateField,
    onInputChange: page.handleInputChange,
    onRemoveTag: page.removeTag,
  };
  const pricing = <Pricing {...itemFieldsProps} priceLists={page.priceLists} onUpdatePrice={page.updatePriceListPrice} onUpdateDiscount={page.updatePriceListDiscount} />;
  const tabs: ItemFormTab[] = [
    {
      badge: countErrors(page.errors, [
        "code",
        "skuCode",
        "name",
        "itemType",
        "model",
        "externalReferenceCode",
        "brand",
        "barcode",
        "primaryCategory",
        "uom",
        "behavior",
        "responsibilityCenter",
        "description",
        "tags",
      ]),
      content: <BasicInformation {...itemFieldsProps} showQuickEntryLink={page.mode === "add"} />,
      id: "item-information",
      label: "Basic Information",
    },
    {
      badge: countErrors(page.errors, ["variationAssignments"]),
      content: (
        <Variations
          assignments={page.values.variationAssignments}
          variations={page.variationRecords}
          isReadonly={page.isReadonly}
          onAddAssignment={page.addVariationAssignment}
          onRemoveAssignment={page.removeVariationAssignment}
          onReorderAssignment={page.reorderVariationAssignment}
          onUpdateAssignment={page.updateVariationAssignment}
        />
      ),
      id: "variations",
      label: "Variations",
    },
    {
      badge: countErrors(page.errors, ["costPrice", "wholesalePrice", "wholesaleQuantity", "promoPrice", "discount", "taxTreatment", "priceListPrices"]),
      content: pricing,
      id: "pricing-tax",
      label: "Pricing",
    },
    {
      badge: countErrors(page.errors, [
        "defaultWarehouse",
        "defaultLocation",
        "defaultZone",
        "defaultRack",
        "defaultShelf",
        "defaultBin",
        "defaultLotNo",
        "leadTime",
        "reorderLevel",
        "minimumStock",
        "maximumStock",
      ]),
      content: <Inventory {...itemFieldsProps} />,
      id: "inventory",
      label: "Inventory",
    },
    {
      badge: countErrors(page.errors, ["suppliers"]),
      content: (
        <Suppliers
          error={page.errors.suppliers}
          isReadonly={page.isReadonly}
          supplierOptions={page.supplierOptions}
          suppliers={page.values.suppliers}
          onAddSupplier={page.addSupplier}
          onReorderSupplier={page.reorderSupplier}
          onRemoveSupplier={page.removeSupplier}
          onUpdateSupplier={page.updateSupplier}
        />
      ),
      id: "suppliers",
      label: "Suppliers",
    },
  ];
  const activeTabContent = tabs.find((tab) => tab.id === activeTab)?.content;

  return (
    <>
      <form id={ItemsFormId} onSubmit={page.handleSubmit} className="books-compact-page item-management-form grid gap-5">
        <ModuleHeader
          variant="panel"
          titleAs="h1"
          title={page.mode === "view" && page.existingItem ? page.existingItem.name : isBasicItem && page.mode === "add" ? "Add Basic Item" : copy.title}
          description={isBasicItem ? BasicItemDescriptions[page.mode] : copy.description}
          actionsClassName="w-full sm:w-auto sm:justify-end"
          eyebrow={
            <>
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              Item management
            </>
          }
          actions={
            <ItemActionButtons
              isBasicItem={isBasicItem}
              isReadonly={page.isReadonly}
              item={page.existingItem}
              mode={page.mode}
              nextStatus={page.existingItem ? page.nextStatus : undefined}
              onSave={() => {
                if (page.validateBeforeSubmit()) {
                  setIsSaveDialogOpen(true);
                }
              }}
              onStatusChange={() => page.setIsStatusDialogOpen(true)}
            />
          }
        />

        {isBasicItem ? (
          <>
            <BasicInformation {...itemFieldsProps} isSimplified showQuickEntryLink={page.mode === "add"} />
            {pricing}
          </>
        ) : (
          <>
            <ModuleTabs
              activeTab={activeTab}
              ariaLabel="Item setup sections"
              tabClassName="w-40 justify-center"
              tabs={tabs}
              onTabChange={setActiveTab}
            />
            {activeTabContent}
          </>
        )}
      </form>

      <AppDialog
        confirmLabel="Confirm"
        description={
          page.mode === "edit"
            ? "This will update the selected item with your latest changes."
            : "This will create a new item using the details you entered."
        }
        iconTone="question"
        isOpen={isSaveDialogOpen}
        isPending={isConfirmSubmitPending}
        pendingLabel={getModuleSavePendingLabel(page.mode)}
        title={page.mode === "edit" ? "Save item changes?" : "Save this item?"}
        tone="success"
        onCancel={closeSaveDialog}
        onConfirm={submitFromDialog}
      />

      <AppDialog
        isOpen={page.isStatusDialogOpen}
        isPending={page.isMutating}
        title={page.nextStatus === ItemInactiveStatus ? "Deactivate item?" : "Activate item?"}
        description={`This will mark ${page.existingItem?.name ?? "the selected item"} as ${page.nextStatus.toLowerCase()}.`}
        confirmLabel={page.nextStatus === ItemInactiveStatus ? "Deactivate" : "Activate"}
        tone={page.nextStatus === ItemInactiveStatus ? "deactivate" : "activate"}
        onCancel={() => page.setIsStatusDialogOpen(false)}
        onConfirm={page.handleConfirmStatusChange}
      />
    </>
  );
}

function countErrors(errors: ItemFormErrors, fields: readonly (keyof ItemFormValues | "suppliers")[]) {
  return fields.reduce((count, field) => count + (errors[field] ? 1 : 0), 0);
}
