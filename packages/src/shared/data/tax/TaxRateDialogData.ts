import { createTaxDetails } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import { createEwtOptions as createSharedEwtOptions, createVatOptions as createSharedVatOptions } from "@gr8books/frontend/shared/data/tax/TaxData";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { DisbursementTaxDetails } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export function getVatPercentFromRate(taxRate: string) {
  const seededTaxDetails = createTaxDetails(0, taxRate);

  return seededTaxDetails.vatPercent;
}

export function getEwtPercentFromCode(value: string, taxCodes: AlphanumericTaxCode[]) {
  const matchedTaxRow = taxCodes.find((row) => row.taxType === "EWT" && row.taxCode === value);

  if (matchedTaxRow) {
    return Number(matchedTaxRow.taxRate);
  }

  const matchedPercent = value.match(/(\d+(?:\.\d+)?)(?!.*\d)/);

  return matchedPercent ? Number.parseFloat(matchedPercent[1]) : 0;
}

export function getVatRateFromCode(vatCode: string, taxCodes: AlphanumericTaxCode[]) {
  if (!vatCode) {
    return "0%";
  }

  const matchedTaxRow = taxCodes.find(
    (row) => row.transactionType === "Purchases" && row.taxType === "INPUT VAT" && row.taxCode === vatCode,
  );

  if (matchedTaxRow) {
    return `${matchedTaxRow.taxRate}%`;
  }

  if (vatCode === "VAT-5") {
    return "5%";
  }

  if (vatCode === "VAT-12") {
    return "12%";
  }

  return "0%";
}

export function normalizeVatDropdownValue(taxDetails: DisbursementTaxDetails, taxCodes: AlphanumericTaxCode[]) {
  if (!taxDetails.vatCode) {
    return "";
  }

  if (taxCodes.some((row) => row.taxCode === taxDetails.vatCode)) {
    return taxDetails.vatCode;
  }

  const matchedTaxRow = taxCodes.find(
    (row) => row.transactionType === "Purchases" && row.taxType === "INPUT VAT" && Number(row.taxRate) === taxDetails.vatPercent,
  );

  return matchedTaxRow?.taxCode ?? "";
}

export function createVatOptions(taxCodes: AlphanumericTaxCode[]): AppAdvancedDropdownOption[] {
  return createSharedVatOptions(taxCodes, "Purchases");
}

export function createEwtOptions(taxCodes: AlphanumericTaxCode[]): AppAdvancedDropdownOption[] {
  return createSharedEwtOptions(taxCodes, "Purchases");
}
