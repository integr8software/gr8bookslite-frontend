import type { RequestForPaymentFormValues } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";

/** Party fields that seed the Request for Payment header (lookup option or full party record). */
export type RequestForPaymentPartyDefaults = {
  partyCode?: string;
  partyName?: string;
  termId?: string | number | null;
  termName?: string | null;
  defaultResponsibilityCenterId?: string | number | null;
  defaultResponsibilityCenterName?: string | null;
  defaultPaymentTypeId?: string | number | null;
  defaultPaymentTypeName?: string | null;
  defaultBankAccountId?: string | number | null;
  defaultBank?: string | null;
  defaultBankAccountNo?: string | null;
};

export type RequestForPaymentPartyDefaultsContext = {
  paymentTypes: PaymentTypeRecord[];
  banks: Array<{ id: string; accountNumber: string; bankName: string }>;
  /** Responsibility Center lookup options: value is the code, name the display name, id when known. */
  responsibilityCenters: Array<{ value: string; name?: string; label?: string; id?: string }>;
  /** Requestor being replaced, so a header value that still holds its default can follow the new one. */
  previousParty?: RequestForPaymentPartyDefaults | null;
};

const text = (value: unknown) => (value === null || value === undefined ? "" : String(value).trim());

/**
 * Header values filled from the selected or newly created Requestor:
 * - Payment Method from the party's default Payment Type; left empty when the party has none
 *   (Payment Method is optional and an empty one lets the user pay by CV or DV).
 * - Bank from the party's default bank account when the Payment Type uses a bank; To Bank and
 *   To Account No. from the party's default bank for Bank Transfer.
 * - Terms from the party's terms.
 * - Responsibility Center from the party's default, but only when the field is empty or still holds
 *   the previous requestor's default, so a center the user picked is kept.
 */
export function getRequestForPaymentPartyHeaderDefaults(
  party: RequestForPaymentPartyDefaults,
  current: RequestForPaymentFormValues,
  context: RequestForPaymentPartyDefaultsContext,
): Partial<RequestForPaymentFormValues> {
  const paymentTypeId = text(party.defaultPaymentTypeId);
  const paymentTypeName = text(party.defaultPaymentTypeName);
  const paymentType =
    context.paymentTypes.find((record) => record.id === paymentTypeId) ??
    (paymentTypeName ? context.paymentTypes.find((record) => record.paymentType === paymentTypeName) : undefined);
  const classification = paymentType?.type;
  const usesBank = classification === "Bank Transfer" || classification === "Check" || classification === "Debit Memo" || classification === "Digital Wallet";
  const isBankTransfer = classification === "Bank Transfer";
  const bank = usesBank ? context.banks.find((record) => record.id === text(party.defaultBankAccountId)) : undefined;

  const next: Partial<RequestForPaymentFormValues> = {
    paymentTypeId: paymentType?.id ?? "",
    paymentTypeName: paymentType?.paymentType ?? "",
    bankId: bank?.id ?? "",
    bankAccountNo: bank?.accountNumber ?? "",
    bankName: bank?.bankName ?? "",
    toBank: isBankTransfer ? text(party.defaultBank) : "",
    toAccountNo: isBankTransfer ? text(party.defaultBankAccountNo) : "",
  };

  const termId = text(party.termId);
  if (termId) {
    next.termId = termId;
    next.termName = text(party.termName);
  }

  const findCenter = (source?: RequestForPaymentPartyDefaults | null) => {
    if (!source) return undefined;
    const id = text(source.defaultResponsibilityCenterId);
    const name = text(source.defaultResponsibilityCenterName).toLowerCase();
    return context.responsibilityCenters.find(
      (center) => (id && center.id === id) || (name && (center.name ?? center.label ?? "").trim().toLowerCase() === name),
    );
  };
  const center = findCenter(party);
  const previousCenter = findCenter(context.previousParty);
  const centerIsUntouched = !current.responsibilityCenterCode || (previousCenter !== undefined && current.responsibilityCenterCode === previousCenter.value);
  if (center && centerIsUntouched) {
    next.responsibilityCenterCode = center.value;
    next.responsibilityCenter = center.name ?? center.label ?? center.value;
  }
  return next;
}
