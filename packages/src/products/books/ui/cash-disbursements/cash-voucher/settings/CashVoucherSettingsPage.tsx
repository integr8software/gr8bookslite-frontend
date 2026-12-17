"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CashVoucherLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { CashVoucherSettingsPanel } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/settings/CashVoucherSettingsPanel";

/** Direct entry from the Cash Voucher overview; renders the same panel as Module Settings. */
export function CashVoucherSettingsPage() {
  return (
    <section className="grid min-h-0 min-w-0 gap-3 text-darknavy">
      <ModuleHeader
        variant="panel"
        title="Cash Voucher Settings"
        titleAs="h1"
        description="Set the Cash on Hand account new Cash Vouchers credit. Each voucher can still pick another cash account."
        actions={
          <Link href={CashVoucherLink} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Cash Voucher
          </Link>
        }
      />
      <main className="min-w-0 rounded-lg border border-darknavy/10 bg-white p-3 sm:p-4">
        <CashVoucherSettingsPanel showTitle={false} />
      </main>
    </section>
  );
}
