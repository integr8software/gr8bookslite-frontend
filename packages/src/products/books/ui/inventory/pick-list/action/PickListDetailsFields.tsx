import { PickListStatusOptions } from "@gr8books/frontend/products/books/data/inventory/pick-list/PickListData";
import type { PickListFormValues } from "@gr8books/frontend/products/books/types/inventory/pick-list/PickListTypes";
import {
  DateField,
  FieldClassName,
  FieldShell,
  TextField,
  type PickListFieldUpdater,
} from "@gr8books/frontend/products/books/ui/inventory/pick-list/action/PickListFieldControls";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";

type PickListDetailsFieldsProps = {
  isReadonly: boolean;
  values: PickListFormValues;
  onUpdateField: PickListFieldUpdater<PickListFormValues>;
};

export function PickListDetailsFields({ isReadonly, onUpdateField, values }: PickListDetailsFieldsProps) {
  return (
    <div className="grid min-w-0 gap-5 xl:grid-cols-3">
      {/* First row */}
      <TextField
        id="pick-list-party-name"
        label="Party Name"
        isRequired
        readOnly={isReadonly}
        value={values.partyName}
        onChange={(value) => onUpdateField("partyName", value)}
      />

      <TextField
        id="pick-list-party-code"
        label="Party Code"
        isRequired
        readOnly={isReadonly}
        value={values.partyCode}
        onChange={(value) => onUpdateField("partyCode", value)}
      />

      <TextField
        id="pick-list-transaction-no"
        label="PL No."
        isRequired
        readOnly={isReadonly}
        value={values.transactionNo}
        onChange={(value) => onUpdateField("transactionNo", value)}
      />

      {/* Remarks spans the Driver Name and Plate No rows */}
      <div className="min-w-0 xl:row-span-2 xl:[&>*]:h-full">
        <FieldShell controlId="pick-list-remarks" label="Remarks">
          <AppLimitedTextarea
            placeholder="Enter remarks (optional)..."
            id="pick-list-remarks"
            value={values.remarks}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("remarks", event.target.value)}
            className={`${FieldClassName} min-h-24 resize-none py-3 xl:h-full xl:min-h-0`}
            counterMode="remaining"
            maxLength={250}
          />
        </FieldShell>
      </div>

      {/* Second row */}
      <TextField
        id="pick-list-driver-name"
        label="Driver Name"
        readOnly={isReadonly}
        value={values.driverName}
        onChange={(value) => onUpdateField("driverName", value)}
      />

      <DateField
        id="pick-list-document-date"
        label="PL Date"
        isRequired
        readOnly={isReadonly}
        value={values.documentDate}
        onChange={(value) => onUpdateField("documentDate", value)}
      />

      {/* Third row */}
      <TextField
        id="pick-list-plate-no"
        label="Plate No"
        readOnly={isReadonly}
        value={values.plateNo}
        onChange={(value) => onUpdateField("plateNo", value)}
      />

      <FieldShell controlId="pick-list-status" label="Status">
        <AppAdvancedDropdown
          id="pick-list-status"
          value={values.status}
          readOnly
          options={PickListStatusOptions}
          placeholder="Draft"
          searchPlaceholder="Search status"
          onChange={(value) => onUpdateField("status", String(value))}
        />
      </FieldShell>
    </div>
  );
}
