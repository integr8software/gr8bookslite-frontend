"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ClearAddOnPendingCheckoutDraft,
  ReadAddOnPendingCheckoutDraft,
} from "@gr8books/frontend/platform/data/billing/AddOnPendingCheckoutData";
import { CompleteAddOnCheckoutDraft } from "@gr8books/frontend/platform/services/billing/AddOnBillingApi";
import { InvalidateAddOnBillingQueries } from "@gr8books/frontend/platform/services/billing/AddOnBillingQueryKeys";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type AddOnCompletionStatus = "idle" | "creating" | "created" | "redirecting" | "failed";

/** Finishes the user/branch creation on the payment return page once the prorated checkout is confirmed paid. */
export function useAddOnCheckoutCompletion(input: {
  isAddOn: boolean;
  isPaid: boolean;
  isTerminal: boolean;
  paymentAttemptId: string | null;
}) {
  const { isAddOn, isPaid, isTerminal, paymentAttemptId } = input;
  const queryClient = useQueryClient();
  const hasStartedRef = useRef(false);
  const [status, setStatus] = useState<AddOnCompletionStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAddOn) {
      return;
    }

    if (isTerminal) {
      ClearAddOnPendingCheckoutDraft();
      return;
    }

    if (!isPaid || !paymentAttemptId || hasStartedRef.current) {
      return;
    }

    hasStartedRef.current = true;
    const draft = ReadAddOnPendingCheckoutDraft();

    // setState is deferred so it does not run synchronously inside the effect body.
    window.setTimeout(() => {
      if (!draft) {
        setStatus("failed");
        setError("The pending item was not found. If it was already created, no further action is needed.");
        return;
      }

      setStatus("creating");
      CompleteAddOnCheckoutDraft(draft, paymentAttemptId)
        .then((result) => {
          if (result === "created") {
            ClearAddOnPendingCheckoutDraft();
            InvalidateAddOnBillingQueries(queryClient);
          }
          setStatus(result === "created" ? "created" : "redirecting");
        })
        .catch((cause: unknown) => {
          setStatus("failed");
          setError(getApiErrorMessage(cause, "Could not finish after payment confirmation."));
        });
    }, 0);
  }, [isAddOn, isPaid, isTerminal, paymentAttemptId, queryClient]);

  return { error, status };
}
