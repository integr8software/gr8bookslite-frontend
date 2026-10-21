import type { BillingPaymentFormValues } from "@gr8books/platform/types/billing/BillingTypes";

export const InitialBillingPaymentFormValues: BillingPaymentFormValues = {
  cardholderName: "",
  billingEmail: "",
  contactNumber: "+63 ",
  cardNumber: "",
  expiryMonth: "",
  expiryYear: "",
  cvc: "",
  billingAddress: "",
};
