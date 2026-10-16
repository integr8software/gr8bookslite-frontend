import type { BillingPaymentFormValues } from "@/app/src/platform/billing/types/BillingTypes";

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
