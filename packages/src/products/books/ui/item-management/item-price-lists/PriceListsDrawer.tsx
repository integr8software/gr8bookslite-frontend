"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import {
  PriceListsDrawerFormId,
} from "@gr8books/frontend/products/books/constants/item-management/item-price-lists/PriceListsConstants";
import { createPriceListFormValues } from "@gr8books/frontend/products/books/data/item-management/item-price-lists/PriceListsData";
import type { PriceListDrawerState, PriceListFormValues } from "@gr8books/frontend/products/books/types/item-management/item-price-lists/PriceListsTypes";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

type PriceListsDrawerProps = {
  drawer: PriceListDrawerState;
  onClose: () => void;
  onSave: (values: PriceListFormValues) => void;
};

export function PriceListsDrawer({ drawer, onClose, onSave }: PriceListsDrawerProps) {
  const [values, setValues] = useState(() => createPriceListFormValues(drawer?.record));

  if (!drawer) {
    return null;
  }

  const isReadonly = drawer.mode === "view";
  const title =
    drawer.mode === "add"
      ? "Add Item Price List"
      : drawer.mode === "edit"
        ? `Edit ${drawer.record?.name ?? "Item Price List"}`
        : (drawer.record?.name ?? "Item Price List");

  return (
    <ModuleDrawer
      className="books-compact-drawer item-management-form"
      isOpen
      title={title}
      description="Maintain price list setup details."
      position="right"
      maxWidthClassName="max-w-xl"
      onClose={onClose}
      footer={
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={moduleHeaderActionClassNames.secondary}>
            {isReadonly ? "Close" : "Cancel"}
          </button>
          {!isReadonly ? (
            <button type="submit" form={PriceListsDrawerFormId} className={moduleHeaderActionClassNames.primary}>
              <Save className="h-4 w-4" aria-hidden="true" />
              Save
            </button>
          ) : null}
        </div>
      }
    >
      <form
        id={PriceListsDrawerFormId}
        className="grid gap-4 px-6 py-5"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(values);
        }}
      >
        <Field label="Price List Code" required>
          <input
            value={values.code}
            readOnly={isReadonly}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                code: event.target.value,
              }))
            }
            className={ModuleInputDefaultClassName}
          />
        </Field>
        <Field label="Price List" required>
          <input
            value={values.name}
            readOnly={isReadonly}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                name: event.target.value,
              }))
            }
            className={ModuleInputDefaultClassName}
          />
        </Field>
        <Field label="Customer Group">
          <input
            value={values.customerGroup}
            readOnly={isReadonly}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                customerGroup: event.target.value,
              }))
            }
            className={ModuleInputDefaultClassName}
          />
        </Field>
        <Field label="Currency" required>
          <input
            value={values.currencyCode}
            readOnly={isReadonly}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                currencyCode: event.target.value.toUpperCase(),
              }))
            }
            className={ModuleInputDefaultClassName}
          />
        </Field>
        <Field label="Status" required>
          <AppSwitch
            falseOption={MaintenanceInactiveStatusSwitchOption}
            value={values.status}
            readOnly={isReadonly}
            onChange={(status) =>
              setValues((current) => ({
                ...current,
                status,
              }))
            }
            trueOption={MaintenanceActiveStatusSwitchOption}
          />
        </Field>
      </form>
    </ModuleDrawer>
  );
}

function Field({ children, label, required }: { children: React.ReactNode; label: string; required?: boolean }) {
  return (
    <label>
      <span className="mb-2 block text-sm font-semibold text-darknavy">
        {label}
        <ModuleFieldRequiredMark className="text-coralpink" fallbackRequired={required} label={label} leadingSpace />
      </span>
      {children}
    </label>
  );
}
