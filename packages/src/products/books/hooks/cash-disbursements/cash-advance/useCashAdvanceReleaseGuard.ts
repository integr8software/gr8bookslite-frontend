"use client";

import { useCallback, useRef, useState } from "react";
import type { CashAdvanceReleaseConfirmationDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  getAcknowledgedReleaseIds,
  parseCashAdvanceDuplicateReleaseConflict,
  type CashAdvanceDuplicateReleaseConflict,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceReleaseGuardData";

type PendingConfirmation = {
  conflict: CashAdvanceDuplicateReleaseConflict;
  resolve: (confirmation: CashAdvanceReleaseConfirmationDto | null) => void;
};

/**
 * Wraps a CV/DV save so a second release for the same Cash Advance is confirmed explicitly.
 * `run` retries the save with the user's installment confirmation, or resolves `undefined` when cancelled.
 */
export function useCashAdvanceReleaseGuard() {
  const [pending, setPending] = useState<PendingConfirmation | null>(null);
  const pendingRef = useRef<PendingConfirmation | null>(null);

  const run = useCallback(async <T,>(save: (confirmation?: CashAdvanceReleaseConfirmationDto) => Promise<T>): Promise<T | undefined> => {
    let confirmation: CashAdvanceReleaseConfirmationDto | undefined;
    // Loop: the backend asks again if the set of existing releases changed meanwhile.
    for (;;) {
      try {
        return await save(confirmation);
      } catch (error) {
        const conflict = parseCashAdvanceDuplicateReleaseConflict(error);
        if (!conflict) throw error;
        const answer = await new Promise<CashAdvanceReleaseConfirmationDto | null>((resolve) => {
          const next = { conflict, resolve };
          pendingRef.current = next;
          setPending(next);
        });
        pendingRef.current = null;
        setPending(null);
        if (!answer) return undefined;
        confirmation = answer;
      }
    }
  }, []);

  const confirm = useCallback((reason: string) => {
    const current = pendingRef.current;
    current?.resolve({ reason: reason.trim(), acknowledgedDocumentIds: current ? getAcknowledgedReleaseIds(current.conflict) : [] });
  }, []);

  const cancel = useCallback(() => pendingRef.current?.resolve(null), []);

  return { conflict: pending?.conflict ?? null, confirm, cancel, run };
}
