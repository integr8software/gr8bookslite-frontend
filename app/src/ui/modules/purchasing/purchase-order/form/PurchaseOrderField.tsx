import { useMemo, useState } from "react";
import {
  formatPurchaseTypesFromSelection,
  parsePurchaseTypesToSelection,
} from "@/app/src/data/modules/party-management/PartyPurchaseTypeData";
import { CalendarClock } from "lucide-react";
import {
  PurchaseOrderBooleanOptions,
  PurchaseOrderCurrencyOptions,
  PurchaseOrderStatusOptions,
  PurchaseOrderTypeOptions,
} from "@/app/src/constants/modules/purchasing/purchase-order/PurchaseOrderConstants";
import { generateDefaultPaymentSchedule, getPurchaseOrderTotals } from "@/app/src/data/modules/purchasing/purchase-order/PurchaseOrderData";
import { useTermDropdownOptions } from "@/app/src/hooks/modules/financial-maintenance/terms-maintenance/useTermDropdownOptions";
import type {
  PurchaseOrderFieldUpdater,
  PurchaseOrderFormValues,
  PurchaseOrderStatus,
} from "@/app/src/types/modules/purchasing/purchase-order/PurchaseOrderTypes";
import { AppAdvancedDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppLookupDropdown";
import { MoneyNumberField } from "@/app/src/ui/shared/money/MoneyNumberField";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  DateField,
  FieldShell,
  PurchaseOrderFieldClassName,
  SelectField,
  TextField,
} from "@/app/src/ui/modules/purchasing/purchase-order/form/PurchaseOrderFieldControls";
import { PurchaseOrderPaymentScheduleModal } from "@/app/src/ui/modules/purchasing/purchase-order/form/PurchaseOrderPaymentScheduleModal";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";

export type PurchaseOrderSupplierFieldsProps = {
  isReadonly: boolean;
  isTransactionNumberReadonly: boolean;
  isCopyLocked?: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  projectOptions: AppAdvancedDropdownOption[];
  values: PurchaseOrderFormValues;
  onSelectParty: (partyCode: string) => void;
  onSelectProject: (projectCode: string) => void;
  onUpdateField: PurchaseOrderFieldUpdater<PurchaseOrderFormValues>;
  onUpdateVatInclusiveMode?: (mode: "VAT Inc" | "VAT Ex") => void;
};

export function PurchaseOrderSupplierFields({
  isReadonly,
  isTransactionNumberReadonly,
  isCopyLocked = false,
  partyOptions,
  projectOptions,
  onSelectParty,
  onSelectProject,
  onUpdateField,
  onUpdateVatInclusiveMode,
  values,
}: PurchaseOrderSupplierFieldsProps) {
  const [showPaymentScheduleModal, setShowPaymentScheduleModal] = useState(false);
  const { options: termOptions, terms } = useTermDropdownOptions();
  const totals = useMemo(() => getPurchaseOrderTotals(values), [values]);
  const sourceReadOnly = isReadonly || isCopyLocked;
  const selectedPartyOption = partyOptions.find((p) => p.value === values.vceCode);
  const partyDisplayName = selectedPartyOption
    ? `${selectedPartyOption.name}${selectedPartyOption.value ? ` - ${selectedPartyOption.value}` : ""}`
    : values.vceName
      ? `${values.vceName}${values.vceCode ? ` - ${values.vceCode}` : ""}`
      : values.vceCode;

  const mergedTermOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const list = [...termOptions];
    if (
      values.termsOfPayment &&
      !list.some((opt) => opt.name.trim().toLowerCase() === values.termsOfPayment.trim().toLowerCase() || opt.value === values.termId)
    ) {
      list.unshift({
        description: "Current Term",
        name: values.termsOfPayment,
        value: values.termId || values.termsOfPayment,
      });
    }
    return list;
  }, [termOptions, values.termId, values.termsOfPayment]);

  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-2">
      <ModuleSection number={1} title="Supplier Information" collapsible>
        <div className="transaction-compact-fields grid min-w-0 content-start gap-2.5 md:grid-cols-2">
          <div className="md:col-span-2">
            {sourceReadOnly ? (
              <TextField
                id="purchase-order-party-name"
                label="Party Name"
                isRequired
                readOnly
                value={partyDisplayName}
                onChange={() => undefined}
              />
            ) : (
              <FieldShell controlId="purchase-order-party-name" label="Party Name" isRequired>
                <AppAdvancedDropdown
                  id="purchase-order-party-name"
                  className="w-full min-w-0"
                  value={values.vceCode}
                  readOnly={false}
                  options={partyOptions}
                  placeholder="Select Party Name"
                  searchPlaceholder="Search Party Name"
                  showSelectedDetails
                  onChange={(value) => onSelectParty(String(value))}
                />
              </FieldShell>
            )}
          </div>
          <FieldShell controlId="purchase-order-project-name" label="Project Name">
            <AppLookupDropdown
              id="purchase-order-project-name"
              className={sourceReadOnly ? "po-project-readonly" : undefined}
              value={values.projectCode}
              readOnly={isReadonly || Boolean(values.copyFromSource)}
              options={projectOptions}
              placeholder="Select Project Name"
              searchPlaceholder="Search Project Name"
              showSelectedDetails
              onChange={onSelectProject}
            />
          </FieldShell>
          <TextField
            id="purchase-order-contact-person"
            label="Contact Person"
            readOnly={isReadonly}
            value={values.contactPerson}
            onChange={(value) => onUpdateField("contactPerson", value)}
          />
          <TextField
            id="purchase-order-email-address"
            label="Email Address"
            readOnly={isReadonly}
            value={values.emailAddress}
            onChange={(value) => onUpdateField("emailAddress", value)}
          />
          <TextField
            id="purchase-order-contact-no"
            label="Contact No."
            readOnly={isReadonly}
            value={values.contactNo}
            onChange={(value) => onUpdateField("contactNo", value)}
          />
          <div className="md:col-span-2">
            <TextField
              id="purchase-order-address"
              label="Address"
              readOnly={sourceReadOnly}
              value={values.address}
              onChange={(value) => onUpdateField("address", value)}
            />
          </div>
          <div className="md:col-span-2">
            <FieldShell controlId="purchase-order-remarks" label="Remarks">
              <textarea
                id="purchase-order-remarks"
                value={values.remarks ?? ""}
                readOnly={isReadonly}
                maxLength={500}
                placeholder="Enter remarks (optional)..."
                onChange={(event) => onUpdateField("remarks", event.target.value)}
                className={`${PurchaseOrderFieldClassName} min-h-20 py-3`}
              />
            </FieldShell>
          </div>
        </div>
      </ModuleSection>
      <ModuleSection number={2} title="Purchase Order Information" collapsible>
        <div className="transaction-compact-fields grid min-w-0 gap-2.5 xl:grid-cols-2">
          <div className="grid min-w-0 content-start gap-2.5">
            <FieldShell
              controlId="purchase-order-purchase-type"
              label="Purchase Type"
              isRequired
            >
              <AppAdvancedDropdown
                id="purchase-order-purchase-type"
                centerContent
                controlStyle={{ display: "flex", alignItems: "center" }}
                readOnly={isReadonly}
                selectionMode="multiple"
                isSearchable={false}
                removeSelectionOnSelectedOptionClick
                showSelectionRemoveButton={false}
                value={parsePurchaseTypesToSelection(values.purchaseType)}
                options={PurchaseOrderTypeOptions.map((option) => ({ name: option, value: option }))}
                placeholder="--Select Purchase Type--"
                onChange={(selected) => onUpdateField("purchaseType", formatPurchaseTypesFromSelection(selected))}
              />
            </FieldShell>
            <SelectField
              id="purchase-order-vat-inclusive"
              label="VAT Inc"
              readOnly={isReadonly}
              value={(values.vatInclusiveMode ?? "VAT Inc") === "VAT Inc" ? "True" : "False"}
              options={PurchaseOrderBooleanOptions}
              onChange={(value) => {
                const nextMode = value === "False" ? "VAT Ex" : "VAT Inc";
                onUpdateField("vatInclusiveMode", nextMode);
                onUpdateVatInclusiveMode?.(nextMode);
              }}
            />
            <CurrencyExchangeRateField
              isReadonly={isReadonly}
              currency={values.currency}
              exchangeRate={values.exchangeRate}
              onCurrencyChange={(value) => onUpdateField("currency", value)}
              onExchangeRateChange={(value) => onUpdateField("exchangeRate", value)}
            />
            <div className="flex items-end gap-2">
              <div className="flex-1 min-w-0">
                <FieldShell controlId="purchase-order-terms-of-payment" label="Terms of Payment">
                  <AppAdvancedDropdown
                    id="purchase-order-terms-of-payment"
                    readOnly={isReadonly}
                    value={values.termId || values.termsOfPayment}
                    options={mergedTermOptions}
                    placeholder="--Select Terms--"
                    searchPlaceholder="Search Terms"
                    onChange={(val) => {
                      const selectedId = String(val);
                      const matchedOption = mergedTermOptions.find((opt) => opt.value === selectedId);
                      const selectedName = matchedOption?.name ?? selectedId;
                      onUpdateField("termId", selectedId);
                      onUpdateField("termsOfPayment", selectedName);
                      const nextSchedules = generateDefaultPaymentSchedule(
                        values.documentDate,
                        selectedId || selectedName,
                        totals.grossAmount,
                        terms,
                      );
                      onUpdateField("paymentSchedules", nextSchedules);
                    }}
                  />
                </FieldShell>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentScheduleModal(true)}
                className="mb-0.5 inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-darknavy/15 bg-white px-3 text-xs font-semibold text-darknavy shadow-sm transition hover:border-skyblue hover:bg-skyblue/10 hover:text-skyblue active:scale-95"
                title="Open Payment Schedule"
              >
                <CalendarClock className="h-4 w-4 text-skyblue" />
                <span className="hidden sm:inline">Schedule</span>
              </button>
            </div>
          </div>
          <div className="grid min-w-0 content-start gap-2.5">
            <TextField
              id="purchase-order-trans-no"
              label="PO No."
              isRequired
              readOnly={isReadonly || isTransactionNumberReadonly}
              value={values.transNo}
              onChange={(value) => onUpdateField("transNo", value)}
            />
            <DateField
              id="purchase-order-document-date"
              label="PO Date"
              isRequired
              readOnly={isReadonly}
              value={values.documentDate}
              onChange={(value) => onUpdateField("documentDate", value)}
            />
            <DateField
              id="purchase-order-delivery-date"
              label="Date Needed"
              readOnly={isReadonly}
              value={values.deliveryDate}
              onChange={(value) => onUpdateField("deliveryDate", value)}
            />
            <SelectField
              id="purchase-order-status"
              label="Status"
              readOnly
              value={values.status}
              options={PurchaseOrderStatusOptions}
              onChange={(value) => onUpdateField("status", value as PurchaseOrderStatus)}
            />
          </div>
        </div>
      </ModuleSection>

      <PurchaseOrderPaymentScheduleModal
        availableTerms={terms}
        isOpen={showPaymentScheduleModal}
        isReadonly={isReadonly}
        poDate={values.documentDate}
        schedules={values.paymentSchedules ?? []}
        termId={values.termId}
        termsOfPayment={values.termsOfPayment}
        totalAmount={totals.grossAmount}
        onClose={() => setShowPaymentScheduleModal(false)}
        onSave={(schedules) => onUpdateField("paymentSchedules", schedules)}
      />
    </div>
  );
}

function CurrencyExchangeRateField({
  currency,
  exchangeRate,
  isReadonly,
  onCurrencyChange,
  onExchangeRateChange,
}: {
  currency: string;
  exchangeRate: number;
  isReadonly: boolean;
  onCurrencyChange: (value: string) => void;
  onExchangeRateChange: (value: number) => void;
}) {
  return (
    <>
      <FieldShell controlId="purchase-order-currency" label="Currency">
        <AppAdvancedDropdown
          id="purchase-order-currency"
          className="w-full min-w-0"
          value={currency ?? ""}
          readOnly={isReadonly}
          isClearable={false}
          options={PurchaseOrderCurrencyOptions.map((option) => ({
            name: option,
            value: option,
          }))}
          placeholder="PHP"
          onChange={(value) => onCurrencyChange(String(value))}
        />
      </FieldShell>
      <FieldShell controlId="purchase-order-exchange-rate" label="Exchange Rate">
        <MoneyNumberField
          id="purchase-order-exchange-rate"
          value={String(exchangeRate ?? "")}
          readOnly={isReadonly}
          onValueChange={(value) => onExchangeRateChange(Number(value) || 0)}
          className={`${PurchaseOrderFieldClassName} text-right tabular-nums`}
        />
      </FieldShell>
    </>
  );
}
