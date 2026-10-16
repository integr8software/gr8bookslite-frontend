import type {
  AttachCompanySubscriptionPaymentMethodDto,
  AttachPaymentMethodResponseDto,
  BillingPaymentMethodsResponseDto,
  BillingPlanPriceResponseDto,
  BillingPlanResponseDto,
  BillingPlansResponseDto,
  BillingSubscriptionSetupResponseDto,
  CancelCompanySubscriptionDto,
  CancelSubscriptionResponseDto,
  CurrentSubscriptionResponseDto,
  SubscribeCompanyDto,
  SubscribeCompanyResponseDto,
} from "@/app/src/generated/api/gR8BooksNeoAPI.schemas";

export type BillingCycle = "monthly" | "yearly";

export type BillingCycleApi = "MONTHLY" | "YEARLY";

export type BillingPlanScope = "ONBOARDING" | "ADDITIONAL_COMPANY";

export type BillingMode = "MANUAL" | "AUTO";

export type ManualBillingPurpose =
  | "ONBOARDING"
  | "RENEWAL"
  | "ADDITIONAL_COMPANY";

export type ManualBillingCheckoutStatus =
  | "pending"
  | "success"
  | "failed"
  | "cancelled"
  | "expired";

export type BillingPlanPrice = BillingPlanPriceResponseDto;
export type BillingPlan = BillingPlanResponseDto;

export type BillingCustomer = {
  id: number;
  email: string | null;
  name: string | null;
  phone: string | null;
  externalCustomerId: string | null;
};

export type BillingPaymentMethod = {
  id: number;
  type: string;
  brand: string | null;
  last4: string | null;
  expMonth: number | null;
  expYear: number | null;
  isDefault: boolean;
  externalPaymentMethodId: string;
  company?: {
    id: number;
    name: string;
  };
  subscription?: {
    id: number;
    status: string;
    plan: {
      code: string;
      name: string;
    };
  } | null;
};

export type BillingInvoice = {
  id: number;
  externalInvoiceId: string | null;
  externalPaymentIntentId: string | null;
  status: string;
  billingReason: string | null;
  currency: string | null;
  amountDueInCents: number | null;
  amountPaidInCents: number | null;
  dueAt: string | null;
  paidAt: string | null;
  finalizedAt: string | null;
  periodStartAt: string | null;
  periodEndAt: string | null;
};

export type CompanySubscription = {
  id: number;
  status: string;
  billingCycle: BillingCycleApi;
  billingProvider: string;
  startsAt: string | null;
  trialEndsAt: string | null;
  currentPeriodStartAt: string | null;
  nextBillingAt: string | null;
  endsAt: string | null;
  canceledAt: string | null;
  cancelAtPeriodEnd: boolean;
  failureCode: string | null;
  failureMessage: string | null;
  providerReferences: {
    customerId: string | null;
    subscriptionId: string | null;
    planId: string | null;
    paymentMethodId: string | null;
    latestInvoiceId: string | null;
    latestPaymentIntentId: string | null;
  };
  plan: {
    code: string;
    name: string;
    description: string | null;
    currency: string;
    trialDays: number;
    monthlyPriceInCents: number | null;
    yearlyPriceInCents: number | null;
  };
  billingCustomer: BillingCustomer | null;
  paymentMethods: BillingPaymentMethod[];
  invoices: BillingInvoice[];
};

export type BillingPlansResponse = BillingPlansResponseDto;
export type BillingPaymentMethodsResponse = BillingPaymentMethodsResponseDto;
export type CurrentSubscriptionResponse = CurrentSubscriptionResponseDto;
export type BillingSubscriptionSetupResponse = BillingSubscriptionSetupResponseDto;
export type SubscribeCompanyRequest = SubscribeCompanyDto;
export type SubscribeCompanyResponse = SubscribeCompanyResponseDto;
export type AttachPaymentMethodRequest = AttachCompanySubscriptionPaymentMethodDto;
export type AttachPaymentMethodResponse = AttachPaymentMethodResponseDto;
export type CancelSubscriptionRequest = CancelCompanySubscriptionDto;
export type CancelSubscriptionResponse = CancelSubscriptionResponseDto;

export type BillingPaymentFormValues = {
  cardholderName: string;
  billingEmail: string;
  contactNumber: string;
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cvc: string;
  billingAddress: string;
};

export type BillingPaymentFormErrors = Partial<
  Record<keyof BillingPaymentFormValues | "planCode", string[]>
>;

