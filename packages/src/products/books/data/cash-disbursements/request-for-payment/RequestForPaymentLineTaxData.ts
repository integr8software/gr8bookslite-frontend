import {
  calculateDisbursementLineTaxFields,
  getDisbursementLineSupplierAutoFill,
} from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/DisbursementLineTaxData";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";

type SupplierAutoFillArgs = Parameters<typeof getDisbursementLineSupplierAutoFill>;

/**
 * Vendor defaults for a Payment Request Item, used both when a vendor is picked and when one is
 * created from the row: VAT Type, EWT Code and Responsibility Center come from the shared
 * disbursement-line auto-fill; EWT Treatment follows the vendor's default treatment
 * ("Inclusive" or "Gross Up") when an EWT Code resolves, otherwise the shared rule
 * (Inclusive with an EWT Code, None without). The shared helper is unchanged so Petty Cash
 * Voucher and Revolving Fund keep their behaviour.
 */
export function getRequestForPaymentLineSupplierAutoFill(
  supplier: SupplierAutoFillArgs[0],
  currentItem: SupplierAutoFillArgs[1],
  options: SupplierAutoFillArgs[2],
) {
  const autoFill = getDisbursementLineSupplierAutoFill(supplier, currentItem, options);
  const rawTreatment = (supplier as { defaultTaxTreatment?: unknown } | undefined)?.defaultTaxTreatment;
  const partyTreatment: AtcTreatment | null = rawTreatment === "Inclusive" || rawTreatment === "Gross Up" ? rawTreatment : null;
  if (!autoFill.atcCode || !partyTreatment || partyTreatment === autoFill.atcTreatment) {
    return autoFill;
  }
  return {
    ...autoFill,
    ...calculateDisbursementLineTaxFields(currentItem?.amount ?? "", autoFill.vatType, autoFill.atcCode, options.taxCodes ?? [], partyTreatment),
    atcTreatment: partyTreatment,
  };
}
