import type {
  BillingCycleApi,
  ManualBillingCheckoutStatus,
  ManualBillingPurpose,
} from "@gr8books/frontend/platform/types/billing/BillingTypes";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { BillingPaymentAttemptResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

type CreateManualCheckoutInput = {
  amountLabel?: string | null;
  /** Omit for add-on purposes; the backend uses the company's current plan and cycle. */
  billingCycle?: BillingCycleApi;
  companyId?: string | number | null;
  companyName?: string | null;
  planCode?: string;
  planName?: string | null;
  purpose: ManualBillingPurpose;
  returnTo: string;
};

export type ManualCheckoutSession = {
  checkoutSessionId: string;
  checkoutUrl: string;
  paymentAttemptId: string | number;
  /** @deprecated Use paymentAttemptId. */
  paymentRequestId: string | number;
  status?: string;
};

function GetAbsoluteUrl(path: string) {
  if (typeof window === "undefined") {
    return path;
  }

  return new URL(path, window.location.origin).toString();
}

export function BuildManualPaymentStatusUrl(
  input: CreateManualCheckoutInput,
  status: ManualBillingCheckoutStatus,
) {
  const params = new URLSearchParams({
    amountLabel: input.amountLabel ?? "",
    billingCycle: input.billingCycle ?? "",
    companyId: input.companyId == null ? "" : String(input.companyId),
    companyName: input.companyName ?? "",
    planCode: input.planCode ?? "",
    planName: input.planName ?? input.planCode ?? "",
    purpose: input.purpose,
    returnTo: input.returnTo,
  });

  return GetAbsoluteUrl(`/billing/payment/${status}?${params.toString()}`);
}

export async function CreateManualCheckout(
  input: CreateManualCheckoutInput,
): Promise<ManualCheckoutSession> {
  const response = await ApiClient.post<ManualCheckoutSession>(
    "/billing/checkout-sessions",
    {
      billingCycle: input.billingCycle,
      cancelUrl: BuildManualPaymentStatusUrl(input, "cancelled"),
      companyId:
        input.companyId == null || input.companyId === ""
          ? undefined
          : Number(input.companyId),
      planCode: input.planCode,
      purpose: input.purpose,
      successUrl: BuildManualPaymentStatusUrl(input, "success"),
    },
  );

  return response.data;
}

export async function GetManualPaymentAttemptStatus(
  paymentAttemptId: string | number,
) {
  const response = await ApiClient.get<BillingPaymentAttemptResponseDto>(
    `/billing/payment-attempts/${paymentAttemptId}`,
  );

  return response.data;
}

/** @deprecated Use GetManualPaymentAttemptStatus. */
export const GetManualPaymentRequestStatus = GetManualPaymentAttemptStatus;
