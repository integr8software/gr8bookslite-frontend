"use client";

import { ReceiptText } from "lucide-react";
import { useTransactionNumberSetupListPage } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetupListPage";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { TransactionNumberSetupCatalog } from "@gr8books/frontend/products/books/ui/system-administration/transaction-number-setup/TransactionNumberSetupCatalog";
import { TransactionNumberSetupEditor } from "@gr8books/frontend/products/books/ui/system-administration/transaction-number-setup/TransactionNumberSetupEditor";

export function TransactionNumberSetupListPage() {
  const page = useTransactionNumberSetupListPage();

  return (
    <section className="grid min-h-0 gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Transaction Number Setup"
        description="Select a transaction module, then update how its document numbers are created."
        eyebrow={
          <>
            <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
            System administration
          </>
        }
      />

      <div className="grid min-h-[38rem] items-stretch overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm xl:grid-cols-[minmax(22rem,0.85fr)_minmax(0,1.35fr)]">
        <TransactionNumberSetupCatalog
          isLoading={page.isLoading}
          query={page.query}
          selectedSetupId={page.selectedSetupId}
          setups={page.setups}
          onQueryChange={page.handleQueryChange}
          onSelectSetup={page.handleSelectSetup}
        />

        <TransactionNumberSetupEditor
          branchOptions={page.branchOptions}
          errors={page.errors}
          actualNextNumberPreview={page.actualNextNumberPreview}
          isLoading={page.isLoading}
          isMutating={page.isMutating}
          nextNumberPreview={page.nextNumberPreview}
          selectedSetup={page.selectedSetup}
          values={page.values}
          onInputChange={page.handleInputChange}
          onReset={page.handleReset}
          onStartingNumberBlur={page.handleStartingNumberBlur}
          onSubmit={page.handleSubmit}
          onToggleBranch={page.toggleBranch}
        />
      </div>
    </section>
  );
}
