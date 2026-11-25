import type {
  AddOnQuoteResponseDto,
  CreateCompanyUnitDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { WorkspaceCompanyUserFormValues } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";

export type AddOnPurpose = "ADDITIONAL_USER" | "ADDITIONAL_BRANCH" | "ADDITIONAL_SATELLITE";

export type AddOnQuote = AddOnQuoteResponseDto;

/** One company's pending add-on payment. AUTO charges the saved card in place; MANUAL goes to PayMongo checkout. */
export type AddOnPayable = {
  amountLabel: string;
  billingMode: AddOnQuote["billingMode"];
  companyId: string;
  companyName: string;
  /** An earlier confirmed payment that was never used; reused instead of charging again. */
  paidAttemptId: number | null;
};

export type AddOnCompanyQuote = {
  companyId: string;
  companyName: string;
  quote: AddOnQuote;
};

export type AddOnCheckoutPayment = {
  companyId: string;
  paymentAttemptId: string | number;
};

/** What to create once the prorated checkout is paid. Held in sessionStorage across the PayMongo redirect. */
export type AddOnCheckoutDraft =
  | ({
      kind: "branch";
      payload: CreateCompanyUnitDto;
      returnTo: string;
    } & AddOnPayable)
  | {
      kind: "user";
      values: WorkspaceCompanyUserFormValues;
      /** Companies still to pay, one checkout at a time. The first entry is the checkout currently in progress. */
      queue: AddOnPayable[];
      payments: AddOnCheckoutPayment[];
      returnTo: string;
    };
