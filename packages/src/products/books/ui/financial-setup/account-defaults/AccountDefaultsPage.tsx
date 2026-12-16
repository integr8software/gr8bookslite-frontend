"use client";

import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { AccountDefaultsForm } from "@gr8books/frontend/products/books/ui/financial-setup/account-defaults/AccountDefaultsForm";

export function AccountDefaultsPage() {
  return (
    <section className="grid min-h-0 min-w-0 gap-3 text-darknavy">
      <ModuleHeader
        variant="panel"
        title="Default Accounts"
        titleAs="h1"
        description="Choose the accounts each module uses: petty cash and supplier payments, discounts, item categories, parties, and Value Added Tax (VAT) and withholding taxes."
      />
      <AccountDefaultsForm scope="general" />
    </section>
  );
}
