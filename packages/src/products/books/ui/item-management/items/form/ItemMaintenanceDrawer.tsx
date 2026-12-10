"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useItemsFormPage } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemsFormPage";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { ItemType } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { BasicInformation } from "@gr8books/frontend/products/books/ui/item-management/items/tabs/BasicInformation";
import { Pricing } from "@gr8books/frontend/products/books/ui/item-management/items/tabs/Pricing";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";

type ItemDrawerTab = "basic-information" | "pricing";

// Error keys rendered on the Pricing tab; every other key is on Basic Information.
const PricingErrorKeys = new Set(["costPrice", "wholesalePrice", "wholesaleQuantity", "promoPrice", "discount", "taxTreatment"]);

export function ItemMaintenanceDrawer({ onClose, onCreated, requiredItemType }: { onClose: () => void; onCreated: (item: ItemRecord) => void; requiredItemType?: ItemType }) {
  const formId = useId();
  const [activeTab, setActiveTab] = useState<ItemDrawerTab>("basic-information");
  const page = useItemsFormPage(onCreated);
  useEffect(() => {
    if (requiredItemType && page.values.itemType !== requiredItemType) page.updateField("itemType", requiredItemType);
  }, [page, requiredItemType]);
  const fields = {
    errors: page.errors,
    isReadonly: page.isReadonly,
    values: requiredItemType ? { ...page.values, itemType: requiredItemType } : page.values,
    onFieldChange: page.updateField,
  };
  const errorKeys = Object.entries(page.errors).filter(([, message]) => Boolean(message)).map(([key]) => key);
  const pricingErrorCount = errorKeys.filter((key) => PricingErrorKeys.has(key)).length;
  const basicErrorCount = errorKeys.length - pricingErrorCount;
  const hasPricingError = pricingErrorCount > 0;
  const hasBasicError = basicErrorCount > 0;
  const tabs = [
    { id: "basic-information", label: "Basic Information", hasError: hasBasicError, badge: basicErrorCount, badgeTone: "error" },
    { id: "pricing", label: "Pricing", hasError: hasPricingError, badge: pricingErrorCount, badgeTone: "error" },
  ] as const;

  // Jump to a tab with errors only right after a failed save; typing must not switch tabs.
  const jumpToErrorTabRef = useRef(false);
  useEffect(() => {
    if (!jumpToErrorTabRef.current) return;
    jumpToErrorTabRef.current = false;
    if (activeTab === "basic-information" && !hasBasicError && hasPricingError) setActiveTab("pricing");
    if (activeTab === "pricing" && !hasPricingError && hasBasicError) setActiveTab("basic-information");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per failed save, not when the user switches tabs
  }, [page.errors]);
  const validateBeforeSave = () => {
    const isValid = page.validateBeforeSubmit();
    jumpToErrorTabRef.current = !isValid;
    return isValid;
  };

  return (
    <ModuleDrawer
      className="item-party-border-colors"
      description="Create an item record, then use it on this transaction."
      eyebrow="Item Management"
      formId={formId}
      isOpen
      isSaving={page.isMutating}
      maxWidthClassName="max-w-5xl"
      onBeforeSaveConfirm={validateBeforeSave}
      onClose={onClose}
      title="New Item"
    >
      <form id={formId} onSubmit={page.handleSubmit} className="item-maintenance-drawer grid min-w-0 max-w-full gap-5 px-6 py-5">
        <ModuleTabs activeTab={activeTab} ariaLabel="Item information sections" tabs={tabs} onTabChange={setActiveTab} />
        {activeTab === "basic-information" ? <BasicInformation
          {...fields}
          hidePanelTitle
          categoryOptions={page.categoryOptions}
          defaultAccountEntries={page.defaultAccountEntries}
          isItemCodeReadonly={page.isItemCodeReadonly}
          lockItemType={Boolean(requiredItemType)}
          responsibilityCenterOptions={page.responsibilityCenterOptions}
          uomOptions={page.uomOptions}
          onAddTag={page.addTag}
          onInputChange={page.handleInputChange}
          onRemoveTag={page.removeTag}
        /> : null}
        {activeTab === "pricing" ? <Pricing
          {...fields}
          hidePanelTitle
          priceLists={page.priceLists}
          taxTreatmentOptions={page.taxTreatmentOptions}
          onUpdateDiscount={page.updatePriceListDiscount}
          onUpdatePrice={page.updatePriceListPrice}
        /> : null}
      </form>
    </ModuleDrawer>
  );
}
