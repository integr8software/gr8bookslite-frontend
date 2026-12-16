"use client";

import { useEffect, useState } from "react";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AccountingSetupWelcomeStorageKey } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";

type Welcome = { message?: string; saved?: number; skipped?: number };

/** Shown once on the dashboard right after Accounting Setup finishes (decision 2026-12-16); Finish leaves the flag in sessionStorage. */
export function AccountingSetupWelcomeDialog() {
  const [welcome, setWelcome] = useState<Welcome | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem(AccountingSetupWelcomeStorageKey);
    if (!raw) return;
    sessionStorage.removeItem(AccountingSetupWelcomeStorageKey);
    try {
      setWelcome(JSON.parse(raw) as Welcome);
    } catch {
      setWelcome({});
    }
  }, []);

  const rows = [welcome?.saved && `${welcome.saved} setup row(s) saved`, welcome?.skipped && `${welcome.skipped} skipped`].filter(Boolean).join(", ");
  const close = () => setWelcome(null);

  return (
    <AppDialog
      isOpen={welcome !== null}
      tone="success"
      showCancel={false}
      title="Welcome to your new books"
      description={`${welcome?.message || "Accounting setup is complete."} Your Chart of Accounts and Default Accounts are ready${rows ? `, with ${rows}` : ""}. You can change them any time in Financial Setup.`}
      confirmLabel="Get started"
      onConfirm={close}
      onCancel={close}
    />
  );
}
