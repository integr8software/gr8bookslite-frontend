import type { CSSProperties } from "react";
import { PostDatedCheckTypeOptions } from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import type {
  PostDatedCheckFormErrors,
  PostDatedCheckFormValues,
  PostDatedCheckStatus,
  PostDatedCheckType,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import {
  TransactionDateInput,
  TransactionField,
  TransactionFieldClassName,
  TransactionTextField,
} from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";

export function PostDatedCheckDetailsFields({
  values,
  errors,
  isReadonly,
  isLoadingParties,
  isNumberReadonly,
  partiesError,
  partyOptions,
  registryNo,
  status,
  onAddParty,
  onChangeType,
  onSelectParty,
  onUpdateField,
}: {
  values: PostDatedCheckFormValues;
  errors: PostDatedCheckFormErrors;
  isReadonly: boolean;
  isLoadingParties: boolean;
  isNumberReadonly: boolean;
  partiesError: string;
  partyOptions: AppAdvancedDropdownOption[];
  registryNo: string;
  status: PostDatedCheckStatus | "Open";
  onAddParty?: () => void;
  onChangeType: (type: PostDatedCheckType) => void;
  onSelectParty: (partyId: string) => void;
  onUpdateField: <K extends keyof PostDatedCheckFormValues>(field: K, value: PostDatedCheckFormValues[K]) => void;
}) {
  return (
    <div className="grid min-w-0 gap-2.5 xl:grid-cols-2">
      <TransactionSection
        data-spotlight-id="post-dated-check-customer"
        number={1}
        title="Customer Information"
        collapsible
        className={panelClassName}
      >
        <div className="grid min-w-0 content-start gap-2.5" style={{ "--transaction-form-label-width": "6.5rem" } as CSSProperties}>
          <TransactionField compact controlId="pdc-party" label="Party Name" isRequired error={errors.partyId || partiesError}>
            <AppLookupDropdown
              id="pdc-party"
              options={partyOptions}
              value={values.partyId}
              readOnly={isReadonly}
              placeholder={isLoadingParties ? "Loading parties..." : "Select Party Name"}
              searchPlaceholder="Search Party Name"
              addAction={onAddParty ? { label: "Add Party Name", onClick: onAddParty } : undefined}
              onChange={onSelectParty}
            />
          </TransactionField>
          <TransactionField compact controlId="pdc-remarks" label="Remarks">
            <AppLimitedTextarea
              id="pdc-remarks"
              className={`${TransactionFieldClassName} min-h-24 py-3`}
              maxLength={500}
              placeholder="Enter remarks (optional)..."
              readOnly={isReadonly}
              value={values.remarks}
              onChange={(event) => onUpdateField("remarks", event.target.value)}
            />
          </TransactionField>
        </div>
      </TransactionSection>
      <TransactionSection
        data-spotlight-id="post-dated-check-registry"
        number={2}
        title="Registry Information"
        collapsible
        className={panelClassName}
      >
        <div
          className="transaction-form-columns grid min-w-0 content-start gap-x-5 gap-y-2.5"
          style={{ "--transaction-form-label-width": "5.5rem" } as CSSProperties}
        >
          <TransactionTextField
            compact
            id="pdc-registry-number"
            label="PDC No."
            error={errors.registryNo}
            isReadonly={isNumberReadonly}
            isRequired
            placeholder="Enter PDC number"
            value={registryNo}
            onValueChange={(value) => onUpdateField("registryNo", value)}
          />
          <TransactionField compact controlId="pdc-registry-date" label="PDC Date" isRequired error={errors.registryDate}>
            <TransactionDateInput
              id="pdc-registry-date"
              label="PDC Date"
              className={TransactionFieldClassName}
              readOnly={isReadonly}
              value={values.registryDate}
              onChange={(value) => onUpdateField("registryDate", value)}
            />
          </TransactionField>
          <TransactionField compact controlId="pdc-registry-type" label="Type" isRequired error={errors.type}>
            <AppAdvancedDropdown
              id="pdc-registry-type"
              options={[...PostDatedCheckTypeOptions]}
              value={values.type}
              readOnly={isReadonly}
              isClearable={false}
              placeholder="Select Type"
              searchPlaceholder="Search Type"
              onChange={(value) => onChangeType(String(value) as PostDatedCheckType)}
            />
          </TransactionField>
          <TransactionTextField compact id="pdc-registry-status" label="Status" isReadonly value={status} onValueChange={() => undefined} />
        </div>
      </TransactionSection>
    </div>
  );
}

const panelClassName = "transaction-form-panel transaction-compact-fields transaction-square-compact-fields";
