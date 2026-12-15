import toast from "react-hot-toast";
import {
  billingControllerChargeAddOnV1,
  billingControllerGetAddOnQuoteV1,
  billingControllerGetUsageAddOnAvailabilityV1,
} from "@gr8books/frontend/shared/generated/api/billing/billing";
import { GetAddOnPlanName } from "@gr8books/frontend/platform/data/billing/AddOnBillingData";
import { SaveAddOnPendingCheckoutDraft } from "@gr8books/frontend/platform/data/billing/AddOnPendingCheckoutData";
import {
  BuildManualPaymentStatusUrl,
  CreateManualCheckout,
} from "@gr8books/frontend/platform/services/billing/ManualBillingApi";
import { createWorkspaceCompanyUnit } from "@gr8books/frontend/platform/services/workspace/companies/WorkspaceCompanyUnitApi";
import { AddExistingWorkspaceUser, CreateWorkspaceUser } from "@gr8books/frontend/platform/services/workspace/users/WorkspaceUserApi";
import type {
  AddOnCheckoutDraft,
  AddOnPayable,
  AddOnPurpose,
  AddOnQuote,
} from "@gr8books/frontend/platform/types/billing/AddOnBillingTypes";

export function GetAddOnQuote(companyId: string | number, purpose: AddOnPurpose): Promise<AddOnQuote> {
  return billingControllerGetAddOnQuoteV1({ companyId: Number(companyId), purpose });
}

/** Whether new branches/satellites and users can be purchased (their usage add-on is active). */
export function GetUsageAddOnAvailability() {
  return billingControllerGetUsageAddOnAvailabilityV1();
}

/**
 * Pays for one company's add-on. AUTO companies are charged on their saved card in place; MANUAL ones
 * (or a declined card) go to the PayMongo checkout. Resolves with the paid attempt id, or null when the
 * browser was sent away (checkout or 3-D Secure) and the return page will finish the job.
 */
async function StartAddOnPayment(item: AddOnPayable, purpose: AddOnPurpose, returnTo: string) {
  if (item.paidAttemptId) {
    return item.paidAttemptId;
  }

  const input = {
    amountLabel: item.amountLabel,
    companyId: item.companyId,
    companyName: item.companyName,
    planName: GetAddOnPlanName(purpose),
    purpose,
    returnTo,
  };

  if (item.billingMode === "AUTO") {
    const charge = await billingControllerChargeAddOnV1({
      companyId: Number(item.companyId),
      purpose,
      returnUrl: BuildManualPaymentStatusUrl(input, "success"),
    });

    if (charge.status === "PAID") {
      return charge.paymentAttemptId;
    }

    if (charge.status === "REDIRECT" && charge.redirectUrl) {
      window.location.assign(charge.redirectUrl);
      return null;
    }

    toast.error(`${item.companyName}: the saved card could not be charged. Continuing to checkout.`);
  }

  const session = await CreateManualCheckout(input);

  window.location.assign(session.checkoutUrl);
  return null;
}

/** Pays the draft's current company, then creates the branch/user (or moves on to the next company). */
export async function RunAddOnDraft(draft: AddOnCheckoutDraft): Promise<"created" | "redirected"> {
  const item = draft.kind === "branch" ? draft : draft.queue[0];
  const purpose =
    draft.kind === "user" ? "ADDITIONAL_USER" : draft.payload.type === "SATELLITE" ? "ADDITIONAL_SATELLITE" : "ADDITIONAL_BRANCH";
  const paymentAttemptId = await StartAddOnPayment(item, purpose, draft.returnTo);

  return paymentAttemptId === null ? "redirected" : CompleteAddOnCheckoutDraft(draft, paymentAttemptId);
}

/**
 * Runs once a company's add-on is paid (here or on the payment return page). Creates the branch/user with
 * the paid attempt, or, for a user spanning several chargeable companies, moves on to the next company.
 */
export async function CompleteAddOnCheckoutDraft(
  draft: AddOnCheckoutDraft,
  paymentAttemptId: string | number,
): Promise<"created" | "redirected"> {
  if (draft.kind === "branch") {
    await createWorkspaceCompanyUnit(draft.companyId, {
      ...draft.payload,
      paymentAttemptId: Number(paymentAttemptId),
    });

    return "created";
  }

  const [paidCompany, ...remaining] = draft.queue;
  const payments = [...draft.payments, { companyId: paidCompany.companyId, paymentAttemptId }];

  if (remaining.length > 0) {
    const next = { ...draft, payments, queue: remaining };

    SaveAddOnPendingCheckoutDraft(next);

    return RunAddOnDraft(next);
  }

  if (draft.values.accountType === "existing") {
    await AddExistingWorkspaceUser(draft.values, payments);
  } else {
    await CreateWorkspaceUser(draft.values, payments);
  }

  return "created";
}
