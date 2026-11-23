"use client";

import { useRef, type KeyboardEvent } from "react";
import { parsePcfRfQuantity } from "@gr8books/frontend/products/books/data/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetData";
import type { PcfRfCountSheetDenominationItem } from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

type Group = { title: string; rows: { row: PcfRfCountSheetDenominationItem; index: number }[] };

/**
 * Denomination entry. Quantities are whole numbers (0 by default).
 * Keyboard: Enter or Arrow Down moves to the next quantity, Arrow Up to the previous one; focusing selects the value.
 */
export function PcfRfCountSheetDenominationTable({
  denominations,
  totalCashOnHand,
  readOnly = false,
  currency = "PHP",
  onQuantityChange,
}: {
  denominations: PcfRfCountSheetDenominationItem[];
  totalCashOnHand: number;
  readOnly?: boolean;
  currency?: string;
  onQuantityChange: (index: number, quantity: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const groups: Group[] = [
    { title: "Bills", rows: [] },
    { title: "Coins", rows: [] },
    { title: "Other", rows: [] },
  ];
  denominations.forEach((row, index) => {
    groups[row.kind === "BILL" ? 0 : row.kind === "COIN" ? 1 : 2].rows.push({ row, index });
  });
  const visibleGroups = groups.filter((group) => group.rows.length > 0);
  const order = visibleGroups.flatMap((group) => group.rows.map((item) => item.index));

  const focusQuantity = (index: number) => {
    const input = containerRef.current?.querySelector<HTMLInputElement>(`input[data-quantity-index="${index}"]`);
    input?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    const position = order.indexOf(index);
    if (event.key === "Enter" || event.key === "ArrowDown") {
      event.preventDefault();
      if (position < order.length - 1) focusQuantity(order[position + 1]);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (position > 0) focusQuantity(order[position - 1]);
    }
  };

  return (
    <div ref={containerRef} className="overflow-x-auto bg-white">
      <table className="w-full border-collapse text-sm text-darknavy">
        <caption className="sr-only">Cash on hand by denomination</caption>
        <thead>
          <tr className="border-b border-darknavy/20 bg-darknavy/10 font-semibold">
            <th scope="col" className="px-3 py-2 text-left">Denomination</th>
            <th scope="col" className="w-28 px-2 py-2 text-center sm:w-32">Qty</th>
            <th scope="col" className="px-3 py-2 text-right">Amount ({currency})</th>
          </tr>
        </thead>
        {visibleGroups.map((group) => (
          <tbody key={group.title} className="divide-y divide-darknavy/5">
            <tr className="bg-offwhite/70">
              <th scope="rowgroup" colSpan={3} className="px-3 py-1.5 text-left text-xs font-semibold uppercase tracking-wide text-darknavy/70">
                {group.title}
              </th>
            </tr>
            {group.rows.map(({ row, index }) => (
              <tr key={`${row.kind ?? "any"}-${row.denomination}`} className="transition-colors hover:bg-skyblue/5">
                <th scope="row" className="px-3 py-1.5 text-left font-medium">
                  {row.label}
                </th>
                <td className="px-2 py-1 text-center">
                  {readOnly ? (
                    <span className="font-medium">{row.quantity}</span>
                  ) : (
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      enterKeyHint="next"
                      autoComplete="off"
                      data-quantity-index={index}
                      aria-label={`${row.label} ${group.title === "Other" ? "" : group.title.slice(0, -1).toLowerCase()} quantity`.replace(/\s+/g, " ")}
                      value={String(row.quantity)}
                      onFocus={(event) => event.currentTarget.select()}
                      onChange={(event) => onQuantityChange(index, parsePcfRfQuantity(event.target.value))}
                      onKeyDown={(event) => handleKeyDown(event, index)}
                      className="h-10 w-full max-w-28 rounded-md border border-darknavy/15 bg-white px-2 text-center text-base font-medium tabular-nums outline-none focus:border-skyblue focus:ring-2 focus:ring-skyblue/30 sm:h-8 sm:text-sm"
                    />
                  )}
                </td>
                <td className="px-3 py-1.5 text-right font-medium tabular-nums">{row.amount > 0 ? formatAmount(row.amount) : "-"}</td>
              </tr>
            ))}
          </tbody>
        ))}
        <tfoot>
          <tr className="border-t border-darknavy/20 bg-offwhite/70 font-bold">
            <td colSpan={2} className="px-3 py-2.5 text-left">
              Total Cash on Hand
            </td>
            <td className="px-3 py-2.5 text-right tabular-nums">
              {currency} {formatAmount(totalCashOnHand)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
