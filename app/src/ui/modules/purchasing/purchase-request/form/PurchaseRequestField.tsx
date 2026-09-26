import {
  PurchaseRequestAddResponsibilityCenterLabel,
  PurchaseRequestCurrencyOptions,
  PurchaseRequestResponsibilityCenterLabel,
  PurchaseRequestResponsibilityCenterPlaceholder,
  PurchaseRequestResponsibilityCenterSearchPlaceholder,
  PurchaseRequestStatusOptions,
  PurchaseRequestTypeOptions,
} from "@/app/src/constants/modules/purchasing/purchase-request/PurchaseRequestConstants";
import type {
  PurchaseRequestFieldUpdater,
  PurchaseRequestFormValues,
  PurchaseRequestStatus,
} from "@/app/src/types/modules/purchasing/purchase-request/PurchaseRequestTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  formatPurchaseTypesFromSelection,
  parsePurchaseTypesToSelection,
} from "@/app/src/data/modules/party-management/PartyPurchaseTypeData";
import {
  PurchaseRequestDateField,
  PurchaseRequestFieldClassName,
  PurchaseRequestFieldShell,
  PurchaseRequestSelectField,
  PurchaseRequestTextareaClassName,
  PurchaseRequestTextField,
} from "@/app/src/ui/modules/purchasing/purchase-request/form/PurchaseRequestFieldControls";
import { AppAdvancedDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppLookupDropdown";
import { MoneyNumberField } from "@/app/src/ui/shared/money/MoneyNumberField";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";

type PurchaseRequestSupplierFieldsProps = {
  isReadonly: boolean;
  isCopyLocked?: boolean;
  isTransactionNumberReadonly: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  projectOptions: AppAdvancedDropdownOption[];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  values: PurchaseRequestFormValues;
  onOpenPartyDrawer: () => void;
  onOpenProjectDrawer: () => void;
  onOpenResponsibilityCenterDrawer: () => void;
  onSelectParty: (partyCode: string, partyName: string) => void;
  onSelectProject: (projectCode: string, projectName: string) => void;
  onSelectResponsibilityCenter: (centerId: string, centerName: string) => void;
  onUpdateField: PurchaseRequestFieldUpdater<PurchaseRequestFormValues>;
};

export function PurchaseRequestSupplierFields({
  isReadonly,
  isCopyLocked = false,
  isTransactionNumberReadonly,
  onOpenPartyDrawer,
  onOpenProjectDrawer,
  onOpenResponsibilityCenterDrawer,
  onSelectParty,
  onSelectProject,
  onSelectResponsibilityCenter,
  onUpdateField,
  partyOptions,
  projectOptions,
  responsibilityCenterOptions,
  values,
}: PurchaseRequestSupplierFieldsProps) {
  const sourceReadOnly = isReadonly || isCopyLocked;

  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <ModuleSection number={1} title="Supplier Information" collapsible defaultCollapsed>
      <div className="grid min-w-0 gap-4">
        <PurchaseRequestFieldShell controlId="purchase-request-vce-name" label="Party Name" isRequired>
          <AppLookupDropdown
            id="purchase-request-vce-name"
            value={values.vceCode}
            readOnly={sourceReadOnly}
            options={partyOptions}
            placeholder="Select Party Name"
            searchPlaceholder="Search Party Name"
            showSelectedDetails
            addAction={!sourceReadOnly ? { label: "Add Party Name", onClick: onOpenPartyDrawer } : undefined}
            onChange={onSelectParty}
          />
        </PurchaseRequestFieldShell>
        <PurchaseRequestFieldShell controlId="purchase-request-vendor-address" label="Address">
          <textarea
            id="purchase-request-vendor-address"
            readOnly={sourceReadOnly}
            value={values.vendorAddress ?? ""}
            onChange={(event) => onUpdateField("vendorAddress", event.target.value)}
            className={`${PurchaseRequestFieldClassName} min-h-20 py-3`}
          />
        </PurchaseRequestFieldShell>
        <PurchaseRequestFieldShell controlId="purchase-request-project-name" label="Project Name">
          <AppLookupDropdown
            id="purchase-request-project-name"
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
      </ModuleSection>

      <ModuleSection number={2} title="Request Information" collapsible defaultCollapsed>
      <div className="grid min-w-0 gap-4 md:grid-cols-2">
      <div className="grid min-w-0 content-start gap-4">
        <PurchaseRequestFieldShell controlId="purchase-request-purchase-type" label="Purchase Type" isRequired>
          <AppAdvancedDropdown
            id="purchase-request-purchase-type"
            disabled={isReadonly}
            emptyMessage="No matching purchase type found."
            isSearchable={false}
            options={PurchaseRequestTypeOptions.map((option) => ({
              name: option,
              value: option,
            }))}
            preserveOptionOrder
            placeholder="--Select Purchase Type--"
            removeSelectionOnSelectedOptionClick
            selectionMode="multiple"
            showSelectionRemoveButton={false}
            value={parsePurchaseTypesToSelection(values.purchaseType)}
            onChange={(selected) =>
              onUpdateField(
                "purchaseType",
                formatPurchaseTypesFromSelection(selected),
              )
            }
          />
        </PurchaseRequestFieldShell>
        <PurchaseRequestFieldShell controlId="purchase-request-currency" label="Currency">
          <AppAdvancedDropdown
            id="purchase-request-currency"
            className="w-full min-w-0"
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
            readOnly={isReadonly}
            onValueChange={(value) => onUpdateField("exchangeRate", Number(value) || 0)}
            className={`${PurchaseRequestFieldClassName} text-right tabular-nums`}
          />
        </PurchaseRequestFieldShell>
        <PurchaseRequestFieldShell
          controlId="purchase-request-responsibility-center"
          label={PurchaseRequestResponsibilityCenterLabel}
        >
          <AppLookupDropdown
            id="purchase-request-responsibility-center"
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
      </div>

      <div className="grid min-w-0 content-start gap-4">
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
      </div>
      </div>
      </ModuleSection>
    </div>
  );
}
