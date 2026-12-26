import { useMemo } from "react";
import { PostDatedCheckRowNumberColumnWidth } from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import {
  getPostDatedCheckSourceId,
  getPostDatedCheckTotal,
} from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckData";
import type { PostDatedCheckDetail } from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import { createPostDatedCheckReleaseColumns } from "@gr8books/frontend/products/books/ui/cash-receipts/post-dated-check/entries/PostDatedCheckLineColumns";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryError } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryError";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

export function PostDatedCheckReleaseSection({
  checks,
  error,
  hasParty,
  isLoading,
  loadError,
  selectedChecks,
  selectedSourceIds,
  unavailableSourceIds,
  onRetry,
  onToggle,
}: {
  checks: PostDatedCheckDetail[];
  error?: string;
  hasParty: boolean;
  isLoading: boolean;
  loadError: string;
  selectedChecks: PostDatedCheckDetail[];
  selectedSourceIds: ReadonlySet<string>;
  unavailableSourceIds: ReadonlySet<string>;
  onRetry: () => void;
  onToggle: (check: PostDatedCheckDetail) => void;
}) {
  const columns = useMemo(
    () => createPostDatedCheckReleaseColumns({ selectedSourceIds, unavailableSourceIds, onToggle }),
    [onToggle, selectedSourceIds, unavailableSourceIds],
  );
  const emptyMessage = !hasParty
    ? "Select a party to see its checks on hand."
    : isLoading
      ? "Loading available checks..."
      : "This party has no checks available for release.";

  return (
    <TransactionSection
      number={3}
      title={
        <>
          Checks to Release
          <ModuleFieldRequiredMark fallbackRequired label="Checks to Release" />
        </>
      }
      collapsible
      flush
      className="overflow-hidden"
    >
      <p className="border-b border-darknavy/10 px-4 py-2.5 text-sm text-darknavy/65">
        Select whole checks from posted lodgments. Check details cannot be changed.
      </p>
      {loadError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 border-b border-darknavy/10 bg-coralpink/5 p-3 text-sm font-semibold text-coralpink"
        >
          {loadError}
          <button type="button" className="underline" onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : null}
      {checks.length ? (
        <ModuleDataEntry
          columns={columns}
          embedded
          emptyRowLabel="check"
          hideAddButton
          hideHeader
          hideRowActionMenu
          isReadonly
          isRowInvalid={(check) => unavailableSourceIds.has(getPostDatedCheckSourceId(check))}
          rowNumberColumnWidth={PostDatedCheckRowNumberColumnWidth}
          rows={checks}
          summaryCells={{ amount: formatAmount(getPostDatedCheckTotal(selectedChecks)) }}
          summaryRowHeader="Total"
          title="Checks to Release"
          onAddRows={() => undefined}
          onMoveRow={() => undefined}
          onRemoveRow={() => undefined}
        />
      ) : !loadError ? (
        <p role="status" className="px-4 py-10 text-center text-sm text-darknavy/55">
          {emptyMessage}
        </p>
      ) : null}
      {error ? (
        <div role="alert">
          <ModuleDataEntryError error={error} />
        </div>
      ) : null}
    </TransactionSection>
  );
}
