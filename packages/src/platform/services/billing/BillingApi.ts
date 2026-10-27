import {
  billingControllerAttachPaymentMethodV1,
  billingControllerCancelSubscriptionV1,
  billingControllerGetCurrentSubscriptionV1,
  billingControllerGetSubscriptionSetupV1,
  billingControllerListPaymentMethodsV1,
  billingControllerListPlansV1,
  billingControllerSubscribeCompanyV1,
} from "@gr8books/frontend/shared/generated/api/billing/billing";
import type {
  AttachCompanySubscriptionPaymentMethodDto,
  CancelCompanySubscriptionDto,
  SubscribeCompanyDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { BillingPlanScope } from "@gr8books/frontend/platform/types/billing/BillingTypes";

export async function GetBillingPlans(scope?: BillingPlanScope) {
  return billingControllerListPlansV1(
    scope ? { scope } : undefined,
  );
}

export async function GetBillingSubscriptionSetup(scope?: BillingPlanScope) {
  return billingControllerGetSubscriptionSetupV1(
    scope ? { scope } : undefined,
  );
}

export async function GetBillingPaymentMethods() {
  return billingControllerListPaymentMethodsV1();
}

export async function GetCurrentBillingSubscription() {
  return billingControllerGetCurrentSubscriptionV1();
}

export async function SubscribeCompanyToPlan(
  payload: SubscribeCompanyDto,
) {
  return billingControllerSubscribeCompanyV1(payload);
}

export async function AttachCompanySubscriptionPaymentMethod(
  subscriptionId: number,
  payload: AttachCompanySubscriptionPaymentMethodDto,
) {
  return billingControllerAttachPaymentMethodV1(
    subscriptionId,
    payload,
  );
}

export async function CancelCompanySubscription(
  subscriptionId: number,
  payload: CancelCompanySubscriptionDto,
) {
  return billingControllerCancelSubscriptionV1(
    subscriptionId,
    payload,
  );
}
