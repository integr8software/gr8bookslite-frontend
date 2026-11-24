import {
  PurchaseRequestAddResponsibilityCenterLabel,
  PurchaseRequestCurrencyOptions,
  PurchaseRequestResponsibilityCenterLabel,
  PurchaseRequestResponsibilityCenterPlaceholder,
  PurchaseRequestResponsibilityCenterSearchPlaceholder,
  PurchaseRequestStatusOptions,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import type {
  PurchaseRequestFieldUpdater,
  PurchaseRequestFormValues,
  PurchaseRequestStatus,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  PurchaseRequestDateField,
  PurchaseRequestDropdownClassName,
  PurchaseRequestFieldClassName,
  PurchaseRequestFieldShell,
  PurchaseRequestSelectField,
  PurchaseRequestTextareaClassName,
  PurchaseRequestTextField,
} from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/form/PurchaseRequestFieldControls";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

type PurchaseRequestSupplierFieldsProps = {
  isReadonly: boolean;
  isCopyLocked?: boolean;
  isTransactionNumberReadonly: boolean;
  canOverrideRequestor: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  purchaseTypeOptions: readonly string[];
  projectOptions: AppAdvancedDropdownOption[];
  requestorOptions: AppAdvancedDropdownOption[];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  values: PurchaseRequestFormValues;
  onOpenPartyDrawer: () => void;
  onOpenProjectDrawer: () => void;
  onOpenResponsibilityCenterDrawer: () => void;
  onSelectParty: (partyCode: string, partyName: string) => void;
  onSelectProject: (projectCode: string, projectName: string) => void;
  onSelectRequestor: (partyId: string, partyCode: string, partyName: string) => void;
  onSelectResponsibilityCenter: (centerId: string, centerName: string) => void;
  onUpdateField: PurchaseRequestFieldUpdater<PurchaseRequestFormValues>;
};

export function PurchaseRequestSupplierFields({
  canOverrideRequestor,
  isReadonly,
  isCopyLocked = false,
  isTransactionNumberReadonly,
  onOpenPartyDrawer,
  onOpenProjectDrawer,
  onOpenResponsibilityCenterDrawer,
  onSelectParty,
  onSelectProject,
  onSelectRequestor,
  onSelectResponsibilityCenter,
  onUpdateField,
  partyOptions,
  purchaseTypeOptions,
  projectOptions,
  requestorOptions,
  responsibilityCenterOptions,
  values,
}: PurchaseRequestSupplierFieldsProps) {
  const sourceReadOnly = isReadonly || isCopyLocked;
  const requestorReadOnly = isReadonly || !canOverrideRequestor;

  return (
    <div className="grid min-w-0 items-stretch gap-4 xl:grid-cols-2">
      <TransactionSection number={1} title="Supplier Information" collapsible>
      <div className="transaction-compact-fields purchase-request-compact-fields grid min-w-0 gap-2.5">
        <PurchaseRequestFieldShell controlId="purchase-request-vce-name" label="Suggested Supplier">
          <div className="grid gap-1.5">
            <AppLookupDropdown
              id="purchase-request-vce-name"
              className={PurchaseRequestDropdownClassName}
              value={values.vceCode}
              readOnly={sourceReadOnly}
              options={partyOptions}
              placeholder="Select a vendor (optional)"
              searchPlaceholder="Search vendors"
              showSelectedDetails
              addAction={!sourceReadOnly ? { label: "Add Vendor", onClick: onOpenPartyDrawer } : undefined}
              onChange={onSelectParty}
            />
            <p className="text-xs text-darknavy/60">
              {values.vceName && !values.vceCode
                ? `Supplier suggestion: ${values.vceName}. Select a matching vendor to link it, or leave it as a suggestion.`
                : "Optional. Select a vendor if known; you can choose one later when preparing the PO."}
            </p>
          </div>
        </PurchaseRequestFieldShell>
        <PurchaseRequestFieldShell controlId="purchase-request-project-name" label="Project Name">
          <AppLookupDropdown
            id="purchase-request-project-name"
            className={PurchaseRequestDropdownClassName}
            value={values.projectCode}
            readOnly={sourceReadOnly}
            options={projectOptions}
            placeholder="Select Project Name"
            searchPlaceholder="Search Project Name"
            showSelectedDetails
            addAction={!sourceReadOnly ? { label: "Add Project Name", onClick: onOpenProjectDrawer } : undefined}
            onChange={onSelectProject}
          />
        </PurchaseRequestFieldShell>
        <PurchaseRequestTextField
          id="purchase-request-vendor-address"
          label="Address"
          readOnly={sourceReadOnly}
          value={values.vendorAddress ?? ""}
          onChange={(value) => onUpdateField("vendorAddress", value)}
        />
        <div className="purchase-request-currency-rate-row grid min-w-0 gap-2.5 sm:grid-cols-2">
          <PurchaseRequestFieldShell controlId="purchase-request-currency" label="Currency">
            <AppAdvancedDropdown
              id="purchase-request-currency"
              className={PurchaseRequestDropdownClassName}
              value={values.currency ?? ""}
              readOnly={isReadonly}
              options={PurchaseRequestCurrencyOptions.map((option) => ({
                name: option,
                value: option,
              }))}
              placeholder="PHP"
              onChange={(value) => onUpdateField("currency", String(value))}
            />
          </PurchaseRequestFieldShell>
          <PurchaseRequestFieldShell controlId="purchase-request-exchange-rate" label="Exchange Rate">
            <MoneyNumberField
              id="purchase-request-exchange-rate"
              value={String(values.exchangeRate ?? "")}
              readOnly
              onValueChange={(value) => onUpdateField("exchangeRate", Number(value) || 0)}
              className={`${PurchaseRequestFieldClassName} text-right tabular-nums`}
            />
          </PurchaseRequestFieldShell>
        </div>
        <PurchaseRequestFieldShell controlId="purchase-request-remarks" label="Remarks">
          <textarea
            id="purchase-request-remarks"
            value={values.remarks ?? ""}
            readOnly={isReadonly}
            maxLength={250}
            placeholder="Enter remarks (optional)..."
            onChange={(event) => onUpdateField("remarks", event.target.value)}
            className={PurchaseRequestTextareaClassName}
          />
        </PurchaseRequestFieldShell>
      </div>
      </TransactionSection>

      <TransactionSection number={2} title="Request Information" collapsible className="flex flex-col [&>div:last-child]:flex-1">
      <div className="transaction-compact-fields purchase-request-compact-fields grid h-full min-w-0 gap-2.5 md:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-2.5">
        <PurchaseRequestFieldShell controlId="purchase-request-purchase-type" label="Purchase Type" isRequired>
          <AppAdvancedDropdown
            id="purchase-request-purchase-type"
            className={PurchaseRequestDropdownClassName}
            readOnly={isReadonly}
            emptyMessage="No matching purchase type found."
            isSearchable={false}
            options={purchaseTypeOptions.map((option) => ({
              name: option,
              value: option,
            }))}
            preserveOptionOrder
            placeholder="--Select Purchase Type--"
            value={values.purchaseType}
            onChange={(selected) => onUpdateField("purchaseType", String(selected))}
          />
        </PurchaseRequestFieldShell>
        <PurchaseRequestFieldShell controlId="purchase-request-requestor" label="Requestor">
          <div className="grid gap-1.5">
            <AppLookupDropdown
              id="purchase-request-requestor"
              className={PurchaseRequestDropdownClassName}
              value={values.requestorPartyId || values.requestorName}
              readOnly={requestorReadOnly}
              options={requestorOptions}
              placeholder="Select Requestor"
              searchPlaceholder="Search employees"
              emptyMessage="No matching employee found."
              showSelectedDetails
              onChange={(partyId) => {
                const option = requestorOptions.find((candidate) => candidate.value === partyId);
                onSelectRequestor(partyId, option?.label ?? "", option?.name ?? "");
              }}
            />
            {!isReadonly && !canOverrideRequestor ? (
              <p className="text-xs text-darknavy/60">Defaults to you. Changing the Requestor is turned off in Module Settings.</p>
            ) : null}
          </div>
        </PurchaseRequestFieldShell>
        <PurchaseRequestFieldShell
          controlId="purchase-request-responsibility-center"
          label={PurchaseRequestResponsibilityCenterLabel}
        >
          <AppLookupDropdown
            id="purchase-request-responsibility-center"
            className={PurchaseRequestDropdownClassName}
            value={values.responsibilityCenterId || values.responsibilityCenter}
            readOnly={isReadonly}
            options={responsibilityCenterOptions}
            placeholder={PurchaseRequestResponsibilityCenterPlaceholder}
            searchPlaceholder={PurchaseRequestResponsibilityCenterSearchPlaceholder}
            addAction={
              !isReadonly
                ? {
                    label: PurchaseRequestAddResponsibilityCenterLabel,
                    onClick: onOpenResponsibilityCenterDrawer,
                  }
                : undefined
            }
            onChange={onSelectResponsibilityCenter}
          />
        </PurchaseRequestFieldShell>
        {/* Same layout as PurchaseRequestFieldShell, but it grows to fill the column height. */}
        <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-stretch">
          <label htmlFor="purchase-request-delivery-address" className="pt-2 text-sm font-semibold text-darknavy">
            Delivery Address
          </label>
          <textarea
            id="purchase-request-delivery-address"
            value={values.deliveryAddress}
            readOnly={isReadonly}
            maxLength={500}
            rows={3}
            placeholder="Defaults to the supplier's delivery address"
            onChange={(event) => onUpdateField("deliveryAddress", event.target.value)}
            className={`${PurchaseRequestTextareaClassName} h-full resize-none`}
          />
        </div>
      </div>

      <div className="grid min-w-0 content-start gap-2.5">
        <PurchaseRequestTextField
          id="purchase-request-trans-no"
          label="PR No."
          isRequired
          readOnly={isReadonly || isTransactionNumberReadonly}
          value={values.transNo}
          onChange={(value) => onUpdateField("transNo", value)}
        />
        <PurchaseRequestDateField
          id="purchase-request-pr-date"
          label="PR Date"
          readOnly={isReadonly}
          value={values.prDate}
          onChange={(value) => onUpdateField("prDate", value)}
        />
        <PurchaseRequestSelectField
          id="purchase-request-status"
          label="Status"
          readOnly
          value={values.status}
          options={PurchaseRequestStatusOptions}
          onChange={(value) => onUpdateField("status", value as PurchaseRequestStatus)}
        />
        <PurchaseRequestSelectField
          id="purchase-request-partial-delivery"
          label="Partial Delivery"
          readOnly={isReadonly}
          value={values.partialDelivery ? "Yes" : "No"}
          options={YesNoOptions}
          onChange={(value) => onUpdateField("partialDelivery", value === "Yes")}
        />
        <PurchaseRequestSelectField
          id="purchase-request-vat-inclusive"
          label="VAT Inc"
          readOnly={isReadonly}
          value={values.vatInclusive ? "Yes" : "No"}
          options={YesNoOptions}
          onChange={(value) => onUpdateField("vatInclusive", value === "Yes")}
        />
      </div>
      </div>
      </TransactionSection>
    </div>
  );
}

const YesNoOptions = ["Yes", "No"] as const;
