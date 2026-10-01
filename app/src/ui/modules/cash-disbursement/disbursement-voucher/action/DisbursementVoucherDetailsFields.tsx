import { useMemo } from "react";
import { Plus } from "lucide-react";
import type { DisbursementVoucherDetailsFormProps } from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  createVoucherPaymentTypeOptions,
  useDisbursementVoucherDetailsLookups,
} from "@/app/src/hooks/modules/cash-disbursement/disbursement-voucher/useDisbursementVoucherDetailsLookups";
import {
  ModuleUi2Button,
  ModuleUi2Card,
  ModuleUi2Field,
  ModuleUi2Input,
  ModuleUi2Select,
  moduleUi2ControlClassName,
} from "@/app/src/ui/shared/module/module-ui-2/ModuleUi2";
import { formatExchangeRateInput } from "@/app/src/utils/number.util";

export function DisbursementVoucherDetailsFields({
  canAddPartyName,
  canAddPaymentType,
  canAddProjectName,
  currencyOptions,
  errors,
  isExchangeRateLoading,
  isReadonly,
  onOpenPartyNameDrawer,
  onOpenPaymentTypeDrawer,
  onOpenProjectNameDrawer,
  onCurrencyChange,
  onPartyChange,
  onPaymentTypeChange,
  onUpdateField,
  paymentTypeOptions: propsPaymentTypeOptions,
  paymentTypeRecords: propsPaymentTypeRecords,
  values,
}: DisbursementVoucherDetailsFormProps) {
  const {
    handlePartyLookupOpen,
    handlePaymentTypeLookupOpen,
    handleProjectLookupOpen,
    isPartyLookupLoading,
    isPaymentTypeLookupLoading,
    isProjectLookupLoading,
    partyOptions,
    paymentTypeOptions: lookupPaymentTypeOptions,
    projectOptions,
  } = useDisbursementVoucherDetailsLookups(values, "");

  const paymentTypeOptions = useMemo<AppAdvancedDropdownOption[]>(
    () =>
      propsPaymentTypeOptions ??
      (propsPaymentTypeRecords
        ? createVoucherPaymentTypeOptions({
            currentPaymentType: values.paymentMethod,
            paymentTypeRecords: propsPaymentTypeRecords,
          })
        : lookupPaymentTypeOptions),
    [propsPaymentTypeOptions, propsPaymentTypeRecords, values.paymentMethod, lookupPaymentTypeOptions],
  );

  const selectedParty = partyOptions?.find((option) => option.value === values.partyCode || option.label === values.partyCode);

  return (
    <ModuleUi2Card number={1} title="Voucher Information" titleClassName="!text-black" className="w-full">
      <div className="grid min-w-0 gap-x-4 gap-y-2.5 xl:grid-cols-3">
        <div className="grid content-start gap-2.5">
          <ModuleUi2Field label="DV No." error={errors.voucherNo}>
            <ModuleUi2Input
              value={values.voucherNo}
              readOnly
              placeholder="Auto Generated"
              className="!text-black placeholder:!text-black read-only:!bg-[#f0f1f3]"
            />
          </ModuleUi2Field>
          <ModuleUi2Field label="DV Date" required error={errors.voucherDate}>
            <ModuleUi2Input
              type="date"
              value={values.voucherDate}
              readOnly={isReadonly}
              onChange={(event) => onUpdateField("voucherDate", event.target.value)}
              className="!text-black"
            />
          </ModuleUi2Field>
          <ModuleUi2Field label="Payee" required error={errors.partyName}>
            <div className="flex min-w-0 gap-1.5">
              <ModuleUi2Select
                className="flex-1 !text-black"
                value={selectedParty?.value ?? values.partyCode}
                options={partyOptions ?? []}
                placeholder={isPartyLookupLoading ? "Loading parties..." : "Select payee"}
                disabled={isReadonly}
                onFocus={handlePartyLookupOpen}
                onChange={(event) => {
                  const option = partyOptions?.find((item) => item.value === event.target.value);
                  const name = option?.name ?? "";
                  onPartyChange(option?.label ?? option?.value ?? event.target.value, name);
                  onUpdateField("paymentDetails", { ...values.paymentDetails, payee: name });
                }}
              />
              {!isReadonly && canAddPartyName ? (
                <ModuleUi2Button
                  type="button"
                  className="!h-8 !w-9 !border-[#aeb5bf] !text-black shrink-0 px-0"
                  aria-label="Add party"
                  onClick={onOpenPartyNameDrawer}
                >
                  <Plus className="!h-6 !w-6 stroke-[2.5]" />
                </ModuleUi2Button>
              ) : null}
            </div>
          </ModuleUi2Field>
          <ModuleUi2Field label="Address" className="items-start">
            <textarea
              className={`${moduleUi2ControlClassName} !text-black h-auto min-h-16 resize-y py-1.5`}
              value={selectedParty?.description ?? selectedParty?.selectedDetails ?? ""}
              readOnly
            />
          </ModuleUi2Field>
        </div>

        <div className="grid content-start gap-2.5">
          <ModuleUi2Field label="Payment Method" required error={errors.paymentMethod}>
            <div className="flex min-w-0 gap-1.5">
              <ModuleUi2Select
                className="flex-1 !text-black"
                value={values.paymentMethod}
                options={paymentTypeOptions}
                placeholder={isPaymentTypeLookupLoading ? "Loading methods..." : "Select method"}
                disabled={isReadonly}
                onFocus={handlePaymentTypeLookupOpen}
                onChange={(event) => onPaymentTypeChange(event.target.value)}
              />
              {!isReadonly && canAddPaymentType ? (
                <ModuleUi2Button
                  type="button"
                  className="!h-8 !w-9 !border-[#aeb5bf] !text-black shrink-0 px-0"
                  aria-label="Add payment method"
                  onClick={onOpenPaymentTypeDrawer}
                >
                  <Plus className="!h-6 !w-6 stroke-[2.5]" />
                </ModuleUi2Button>
              ) : null}
            </div>
          </ModuleUi2Field>
          {bankInformation}
          <ModuleUi2Field label="Reference No." error={errors.checkNo}>
            <ModuleUi2Input
              value={values.paymentDetails.checkNo || values.voucherReferenceNo || values.invoiceReferenceNo}
              readOnly={isReadonly}
              onChange={(event) => onUpdateField("paymentDetails", { ...values.paymentDetails, checkNo: event.target.value })}
              className="!text-black"
            />
          </ModuleUi2Field>
          <ModuleUi2Field label="Reference Date" error={errors.checkDate}>
            <ModuleUi2Input
              type="date"
              value={values.paymentDetails.checkDate || values.voucherDate}
              readOnly={isReadonly}
              onChange={(event) => onUpdateField("paymentDetails", { ...values.paymentDetails, checkDate: event.target.value })}
              className="!text-black"
            />
          </ModuleUi2Field>
          <ModuleUi2Field label="Check Status">
            <ModuleUi2Input value={values.paymentDetails.checkStatus ?? ""} readOnly className="!text-black" />
          </ModuleUi2Field>
          <ModuleUi2Field label="Details" className="items-start" error={errors.remarks}>
            <textarea
              className={`${moduleUi2ControlClassName} !text-black h-auto min-h-12 resize-y py-1.5 placeholder:!text-black`}
              value={values.remarks}
              readOnly={isReadonly}
              onChange={(event) => onUpdateField("remarks", event.target.value)}
              placeholder="Enter voucher details"
            />
          </ModuleUi2Field>
        </div>

        <div className="grid content-start gap-2.5">
          <ModuleUi2Field label="Currency" required error={errors.currency}>
            <ModuleUi2Select
              value={values.currency}
              options={currencyOptions}
              placeholder="Select currency"
              className="!text-black"
              disabled={isReadonly}
              onChange={(event) => onCurrencyChange(event.target.value)}
            />
          </ModuleUi2Field>
          <ModuleUi2Field label="Exchange Rate" error={errors.exchangeRate}>
            <ModuleUi2Input
              type="text"
              inputMode="decimal"
              value={values.exchangeRate || ""}
              readOnly={isReadonly || isExchangeRateLoading}
              onChange={(event) => onUpdateField("exchangeRate", formatExchangeRateInput(event.target.value))}
              className="!text-black text-right tabular-nums"
            />
          </ModuleUi2Field>
          <ModuleUi2Field label="Payment Amount">
            <ModuleUi2Input value={values.amount} readOnly className="!text-black text-right font-semibold tabular-nums" />
          </ModuleUi2Field>
          <ModuleUi2Field label="Department">
            <ModuleUi2Input
              value={values.costCenter}
              readOnly={isReadonly}
              onChange={(event) => onUpdateField("costCenter", event.target.value)}
              className="!text-black"
            />
          </ModuleUi2Field>
          <ModuleUi2Field label="Project">
            <div className="flex min-w-0 gap-1.5">
              <ModuleUi2Select
                className="flex-1 !text-black"
                value={values.projectName}
                options={projectOptions ?? []}
                placeholder={isProjectLookupLoading ? "Loading projects..." : "Select project"}
                disabled={isReadonly}
                onFocus={handleProjectLookupOpen}
                onChange={(event) => {
                  const projectName = event.target.value;
                  const project = projectOptions?.find((item) => item.value === projectName);
                  onUpdateField("projectName", projectName);
                  onUpdateField("projectCode", project?.label === projectName ? "" : (project?.label ?? ""));
                }}
              />
              {!isReadonly && canAddProjectName ? (
                <ModuleUi2Button
                  type="button"
                  className="!h-8 !w-9 !border-[#aeb5bf] !text-black shrink-0 px-0"
                  aria-label="Add project"
                  onClick={onOpenProjectNameDrawer}
                >
                  <Plus className="!h-6 !w-6 stroke-[2.5]" />
                </ModuleUi2Button>
              ) : null}
            </div>
          </ModuleUi2Field>
        </div>
      </div>
    </ModuleUi2Card>
  );
}
