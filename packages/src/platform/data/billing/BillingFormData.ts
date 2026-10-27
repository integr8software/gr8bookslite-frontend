import type { BillingPaymentFormValues } from "@gr8books/frontend/platform/types/billing/BillingTypes";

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
