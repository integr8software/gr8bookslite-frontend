import { createBlankDisbursementLineEntry, syncTaxDetailsAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import { getPartyDefaultEwtCode, getPartyDefaultVatCode, getPartyDefaultVatTaxId } from "@gr8books/frontend/shared/data/tax/PartyTaxDefaultsData";
import { findEwtTaxId, getEwtPercentFromCode, getVatPercentFromRate, getVatRateFromCode, parsePercentage } from "@gr8books/frontend/shared/data/tax/TaxData";
import type { DisbursementVoucherPartyDropdownOption } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";

export function createVoucherImportedDetail(input: {
  amount: number;
  amountBasis?: "gross" | "payable";
  disbursementType: { id: string; disbursementTypeName: string; accountCode?: string; accountTitle?: string };
  party?: DisbursementVoucherPartyDropdownOption;
  particulars?: string;
  reference?: string;
  taxCodes: AlphanumericTaxCode[];
}) {
  const { amount, amountBasis = "payable", disbursementType, party, particulars = "", reference = "", taxCodes } = input;
  const entry = createBlankDisbursementLineEntry({
    accountCode: disbursementType.accountCode ?? "",
    accountName: disbursementType.accountTitle ?? disbursementType.disbursementTypeName,
    disbursementType: disbursementType.disbursementTypeName,
    disbursementTypeId: disbursementType.id,
    partyName: party?.name ?? "",
    partyCode: party?.value ?? "",
    particulars,
    remarks: particulars,
    refId: reference,
    debit: amount,
    status: "Pending",
  });
  if (!party) {
    entry.taxDetails = syncTaxDetailsAmount(entry.taxDetails, amount, "0%");
    return entry;
  }
  const vatCode = getPartyDefaultVatCode(party, taxCodes);
  const atcCode = getPartyDefaultEwtCode(party, taxCodes);
  const taxRate = vatCode ? getVatRateFromCode(vatCode, taxCodes) : "0%";
  const atcId = findEwtTaxId(taxCodes, atcCode, party.defaultPurchaseEwtTaxSourceKey);
  const atcTax = taxCodes.find((tax) => tax.id === atcId);
  const atcTreatment = party.defaultTaxTreatment ?? (atcCode ? "Inclusive" : "None");
  const calculationTreatment = amountBasis === "gross" && atcTreatment === "Gross Up" ? "Inclusive" : atcTreatment;
  const taxDetails = syncTaxDetailsAmount({
    ...entry.taxDetails,
    vatCode,
    vatType: vatCode,
    vatPercent: vatCode ? getVatPercentFromRate(taxRate) : 0,
    atcCode,
    atcPercent: atcTax ? parsePercentage(atcTax.taxRate) : atcCode ? getEwtPercentFromCode(atcCode, taxCodes) : 0,
    atcTreatment: calculationTreatment,
  }, amount, taxRate);
  taxDetails.atcTreatment = atcTreatment;
  entry.vatType = vatCode;
  entry.vatTypeId = getPartyDefaultVatTaxId(party, taxCodes);
  entry.atcCode = atcCode;
  entry.atcId = atcId || undefined;
  entry.taxRate = taxRate;
  entry.taxDetails = taxDetails;
  entry.debit = taxDetails.grossAmount;
  return entry;
}
