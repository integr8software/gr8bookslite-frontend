"use client";

import { getFundStatusLabel } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundsData";
import type { Fund } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { FundLifecyclePanel } from "@gr8books/frontend/products/books/ui/financial-setup/funds/FundLifecyclePanel";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function FundDetailsDrawer({ fund, canUpdate, onClose, onChanged }: { fund: Fund; canUpdate: boolean; onClose: () => void; onChanged: (fund: Fund) => void }) {
  return (
    <ModuleDrawer
      actions={<ModuleStatusBadge status={getFundStatusLabel(fund)} />}
      className="books-compact-drawer module-settings-form"
      description={`${fund.fundName} · ${fund.custodian.name}`}
      eyebrow="Funds"
      isOpen
      isReadonly
      maxWidthClassName="max-w-3xl"
      onClose={onClose}
      title="Fund Details"
      footer={
        <div className="grid w-full gap-2 sm:flex sm:justify-end">
          <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onClose}>
            Close
          </button>
        </div>
      }
    >
      <div className="px-6 py-5">
        <FundLifecyclePanel fund={fund} canUpdate={canUpdate} onChanged={onChanged} />
      </div>
    </ModuleDrawer>
  );
}
