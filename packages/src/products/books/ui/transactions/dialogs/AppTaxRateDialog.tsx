"use client";

import { useMemo, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import {
  syncTaxDetailsAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import type { DisbursementTaxDetails } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import { createEwtOptions, createVatOptions, getEwtPercentFromCode, getVatPercentFromRate, getVatRateFromCode, normalizeVatDropdownValue } from "@gr8books/frontend/shared/data/tax/TaxRateDialogData";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";
import {
  AppAdvancedDropdown,
} from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";

export type AppTaxRateDialogValue = {
  taxDetails: DisbursementTaxDetails;
  taxRate: string;
};

type AppTaxRateDialogProps = {
  isOpen: boolean;
  title?: string;
  value: AppTaxRateDialogValue | null;
  onClose: () => void;
  onSave: (value: AppTaxRateDialogValue) => void;
};

export function AppTaxRateDialog({ isOpen, title = "Tax", value, onClose, onSave }: AppTaxRateDialogProps) {
  if (!isOpen || !value) {
    return null;
  }

  return <AppTaxRateDialogEditor key={JSON.stringify(value)} initialValue={value} title={title} onClose={onClose} onSave={onSave} />;
}

function AppTaxRateDialogEditor({
  initialValue,
  title,
  onClose,
  onSave,
}: {
  initialValue: AppTaxRateDialogValue;
  title: string;
  onClose: () => void;
  onSave: (value: AppTaxRateDialogValue) => void;
}) {
  const [draftValue, setDraftValue] = useState(initialValue);
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const vatRateOptions = useMemo(() => createVatOptions(taxCodes), [taxCodes]);
  const ewtOptions = useMemo(() => createEwtOptions(taxCodes), [taxCodes]);

  function updateVatCode(nextVatCode: string) {
    setDraftValue((current) => {
      const nextTaxRate = getVatRateFromCode(nextVatCode, taxCodes);
      const nextVatPercent = getVatPercentFromRate(nextTaxRate);
      const nextTaxDetails = syncTaxDetailsAmount(
        {
          ...current.taxDetails,
          vatCode: nextVatCode,
          vatPercent: nextVatPercent,
        },
        current.taxDetails.atcTreatment === "Gross Up" ? current.taxDetails.amount : current.taxDetails.grossAmount,
        nextTaxRate,
      );

      return {
        taxRate: nextTaxRate,
        taxDetails: nextTaxDetails,
      };
    });
  }

  function updateEwtCode(nextEwtCode: string) {
    setDraftValue((current) => {
      const nextEwtPercent = getEwtPercentFromCode(nextEwtCode, taxCodes);
      const nextTaxDetails = syncTaxDetailsAmount(
        {
          ...current.taxDetails,
          atcCode: nextEwtCode,
          atcPercent: nextEwtPercent,
        },
        current.taxDetails.atcTreatment === "Gross Up" ? current.taxDetails.amount : current.taxDetails.grossAmount,
        current.taxRate,
      );

      return {
        ...current,
        taxDetails: nextTaxDetails,
      };
    });
  }

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/35 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-tax-rate-dialog-title"
        className="w-full max-w-2xl overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-[0_16px_48px_rgba(33,39,56,0.18)]"
      >
        <div className="flex items-center justify-between border-b border-darknavy/10 px-5 py-4">
          <h3 id="app-tax-rate-dialog-title" className="text-2xl font-medium text-darknavy">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded text-darknavy/60 transition hover:bg-darknavy/5"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-3 px-4 py-4">
          <TaxDialogRow controlId="tax-gross-amount" label="Gross Amount :">
            <input
              id="tax-gross-amount"
              value={draftValue.taxDetails.grossAmount.toFixed(2)}
              readOnly
              className={`${ReadOnlyFieldClassName} text-right`}
            />
          </TaxDialogRow>

          <TaxDialogRow controlId="tax-net-amount" label="Net Amount :">
            <input
              id="tax-net-amount"
              value={draftValue.taxDetails.netAmount.toFixed(2)}
              readOnly
              className={`${ReadOnlyFieldClassName} text-right`}
            />
          </TaxDialogRow>

          <TaxDialogRow controlId="tax-vat-code" isRequired label="Tax VAT">
            <AppAdvancedDropdown
              id="tax-vat-code"
              value={normalizeVatDropdownValue(draftValue.taxDetails, taxCodes)}
              options={vatRateOptions}
              placeholder="--Select VAT Rate--"
              searchPlaceholder="Search VAT rate"
              onChange={(value) => updateVatCode(String(value))}
            />
          </TaxDialogRow>

          <TaxDialogRow controlId="tax-vat-percent" label="Percent :">
            <input
              id="tax-vat-percent"
              value={formatPercentField(draftValue.taxDetails.vatPercent)}
              readOnly
              className={`${ReadOnlyFieldClassName} text-right`}
            />
          </TaxDialogRow>

          <TaxDialogRow controlId="tax-vat-amount" label="VAT Amount :">
            <input
              id="tax-vat-amount"
              value={draftValue.taxDetails.vatAmount.toFixed(2)}
              readOnly
              className={`${ReadOnlyFieldClassName} text-right`}
            />
          </TaxDialogRow>

          <TaxDialogRow controlId="tax-ewt-code" label="ATC Code :">
            <AppAdvancedDropdown
              id="tax-ewt-code"
              value={draftValue.taxDetails.atcCode}
              emptyMessage="No ATC codes matched the search."
              options={ewtOptions}
              placeholder="--Select ATC code--"
              searchPlaceholder="Search ATC code, rate, or description"
              onChange={(value) => updateEwtCode(String(value))}
            />
          </TaxDialogRow>

          <TaxDialogRow controlId="tax-ewt-percent" label="Percent :">
            <input
              id="tax-ewt-percent"
              value={formatPercentField(draftValue.taxDetails.atcPercent)}
              readOnly
              className={`${ReadOnlyFieldClassName} text-right`}
            />
          </TaxDialogRow>

          <TaxDialogRow controlId="tax-ewt-amount" label="ATC Amount :">
            <input
              id="tax-ewt-amount"
              value={draftValue.taxDetails.atcAmount.toFixed(2)}
              readOnly
              className={`${ReadOnlyFieldClassName} text-right`}
            />
          </TaxDialogRow>

          <TaxDialogRow controlId="tax-amount" label="Amount :">
            <input
              id="tax-amount"
              value={draftValue.taxDetails.amount.toFixed(2)}
              readOnly
              className={`${ReadOnlyFieldClassName} text-right`}
            />
          </TaxDialogRow>
        </div>

        <div className="border-t border-darknavy/10 px-4 py-3">
          <button
            type="button"
            onClick={() => onSave(draftValue)}
            className="theme-accent-contrast-text inline-flex h-11 w-full items-center justify-center rounded bg-skyblue px-4 text-sm font-semibold transition hover:bg-skyblue/85"
          >
            Save
          </button>
        </div>
      </section>
    </div>
  );
}

function TaxDialogRow({
  children,
  controlId,
  isRequired = false,
  label,
}: {
  children: ReactNode;
  controlId: string;
  isRequired?: boolean;
  label: string;
}) {
  return (
    <div className="grid items-center gap-2 sm:grid-cols-[7.5rem_1fr]">
      <label htmlFor={controlId} className="text-sm text-darknavy/82">
        {label}
        <ModuleFieldRequiredMark fallbackRequired={isRequired} label={label} />
      </label>
      {children}
    </div>
  );
}

const ReadOnlyFieldClassName = "app-theme-field-readonly h-11 w-full rounded-md border px-3 text-sm outline-none";

function formatPercentField(value: number) {
  return `${value.toFixed(2)}%`;
}
