import type { ReactNode } from "react";
import { getPostDatedCheckSourceId } from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckData";
import type { PostDatedCheckDetail } from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import type { ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryCheckboxCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryCheckboxCell";
import { ModuleDataEntryInputCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryInputCell";
import { ModuleDataEntryMoneyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export function createPostDatedCheckLineColumns({
  detailErrors,
  isReadonly,
  onCheckNumberBlur,
  onUpdateRow,
}: {
  detailErrors?: Record<string, Partial<Record<keyof PostDatedCheckDetail, string>>>;
  isReadonly: boolean;
  onCheckNumberBlur: (id: string, checkNumber: string) => void;
  onUpdateRow: (id: string, field: keyof PostDatedCheckDetail, value: string | number) => void;
}): ModuleDataEntryColumn<PostDatedCheckDetail>[] {
  const createTextColumn = (
    id: "pdcDate" | "pdcBank" | "pdcNo" | "referenceNo",
    header: string,
    widthClassName: string,
  ): ModuleDataEntryColumn<PostDatedCheckDetail> => ({
    id,
    header,
    widthClassName,
    renderCell: (row, index, { fieldId }) => {
      const error = detailErrors?.[row.id]?.[id];
      return (
        <EntryCell error={error} onBlur={id === "pdcNo" && !isReadonly ? () => onCheckNumberBlur(row.id, row.pdcNo) : undefined}>
          <ModuleDataEntryInputCell
            id={fieldId}
            name={`${header} ${index + 1}`}
            type={id === "pdcDate" ? "date" : "text"}
            formattedDate={id === "pdcDate"}
            isInvalid={Boolean(error)}
            readOnly={isReadonly}
            title={error}
            value={row[id]}
            onChange={(value) => onUpdateRow(row.id, id, value)}
          />
        </EntryCell>
      );
    },
  });

  return [
    createTextColumn("pdcDate", "Check Date", "w-[12rem]"),
    createTextColumn("pdcBank", "Bank", "w-[18rem]"),
    createTextColumn("pdcNo", "Check Number", "w-[14rem]"),
    {
      id: "amount",
      header: "Amount",
      widthClassName: "w-[14rem]",
      renderCell: (row, index, { fieldId }) => {
        const error = detailErrors?.[row.id]?.amount;
        return (
          <EntryCell error={error}>
            <ModuleDataEntryMoneyCell
              deferFormattingUntilBlur
              id={fieldId}
              name={`Amount ${index + 1}`}
              isInvalid={Boolean(error)}
              readOnly={isReadonly}
              title={error}
              value={row.amount}
              onChange={(value) => {
                const amount = parseMoneyNumberInput(value) || 0;
                if (!isReadonly && amount !== row.amount) onUpdateRow(row.id, "amount", amount);
              }}
            />
          </EntryCell>
        );
      },
    },
    createTextColumn("referenceNo", "Reference No.", "w-[14rem]"),
  ];
}

export function createPostDatedCheckReleaseColumns({
  selectedSourceIds,
  unavailableSourceIds,
  onToggle,
}: {
  selectedSourceIds: ReadonlySet<string>;
  unavailableSourceIds: ReadonlySet<string>;
  onToggle: (check: PostDatedCheckDetail) => void;
}): ModuleDataEntryColumn<PostDatedCheckDetail>[] {
  return [
    {
      id: "select",
      header: "Select",
      widthClassName: "w-[6rem]",
      renderCell: (check, _index, { fieldId }) => (
        <ModuleDataEntryCheckboxCell
          checked={selectedSourceIds.has(getPostDatedCheckSourceId(check))}
          inputId={fieldId}
          isReadonly={false}
          label={`Select check ${check.pdcNo}`}
          onChange={() => onToggle(check)}
        />
      ),
    },
    {
      id: "pdcDate",
      header: "Check Date",
      widthClassName: "w-[12rem]",
      renderCell: (check) => <ModuleDataEntryReadonlyCell value={formatTransactionDisplayDate(check.pdcDate)} />,
    },
    {
      id: "pdcBank",
      header: "Bank",
      widthClassName: "w-[18rem]",
      renderCell: (check) => (
        <ModuleDataEntryReadonlyCell title={check.pdcBank} value={<span className="truncate">{check.pdcBank}</span>} />
      ),
    },
    {
      id: "pdcNo",
      header: "Check Number",
      widthClassName: "w-[16rem]",
      renderCell: (check) => (
        <EntryCell
          error={unavailableSourceIds.has(getPostDatedCheckSourceId(check)) ? "No longer available. Clear this check." : undefined}
        >
          <ModuleDataEntryReadonlyCell title={check.pdcNo} value={<span className="truncate">{check.pdcNo}</span>} />
        </EntryCell>
      ),
    },
    {
      id: "referenceNo",
      header: "Reference No.",
      widthClassName: "w-[14rem]",
      renderCell: (check) => (
        <ModuleDataEntryReadonlyCell
          title={check.referenceNo || undefined}
          value={<span className="truncate">{check.referenceNo || "—"}</span>}
        />
      ),
    },
    {
      id: "amount",
      header: "Amount",
      widthClassName: "w-[14rem]",
      renderCell: (check) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(check.amount)} />,
    },
  ];
}

function EntryCell({ children, error, onBlur }: { children: ReactNode; error?: string; onBlur?: () => void }) {
  return (
    <div className="relative w-full min-w-0" onBlur={onBlur}>
      {children}
      {error ? <span className="block whitespace-normal px-1.5 py-1 text-xs font-medium text-coralpink">{error}</span> : null}
    </div>
  );
}
