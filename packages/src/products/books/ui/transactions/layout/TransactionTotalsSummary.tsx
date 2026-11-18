import { Fragment, useEffect, useState, type ReactNode } from "react";
import { ModuleDataEntryColumnSettingsButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryColumnSettings";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

export type TransactionTotalsSummaryRow = {
  label: string;
  value: ReactNode;
};

type TotalsSettings = {
  order: string[];
  visible: string[];
  labels: Record<string, string>;
};

export function TransactionTotalsSummary({
  children,
  className,
  customizationKey,
  defaultCollapsed = false,
  number,
  rowOptions,
  rows,
  summaryAside,
  title,
  totalLabel,
  totalValue,
}: {
  children?: ReactNode;
  className?: string;
  customizationKey?: string;
  defaultCollapsed?: boolean;
  number?: number | string;
  rowOptions?: readonly string[];
  rows: TransactionTotalsSummaryRow[];
  summaryAside?: ReactNode;
  title: string;
  totalLabel: string;
  /** A function receives the ids of the visible rows, so the total can follow hidden rows. */
  totalValue: ReactNode | ((visibleRowIds: string[]) => ReactNode);
}) {
  const [settings, setSettings] = useState<TotalsSettings | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const rowIds = [...new Set([...(rowOptions ?? []), ...rows.map((row) => row.label)])];
  const orderedIds = [...new Set([...(settings?.order ?? []).filter((id) => rowIds.includes(id)), ...rowIds])];
  const visibleIds = settings?.visible ?? rowIds;
  const visibleRowIds = orderedIds.filter((id) => visibleIds.includes(id));
  const resolvedTotalValue = typeof totalValue === "function" ? totalValue(visibleRowIds) : totalValue;

  useEffect(() => {
    if (!customizationKey) {
      setIsLoaded(false);
      setSettings(null);
      return;
    }
    try {
      const stored = window.localStorage.getItem(customizationKey);
      const parsed: unknown = stored ? JSON.parse(stored) : null;
      setSettings(parseTotalsSettings(parsed));
    } catch {
      setSettings(null);
    }
    setIsLoaded(true);
  }, [customizationKey]);

  useEffect(() => {
    if (!customizationKey || !isLoaded) return;
    if (settings) window.localStorage.setItem(customizationKey, JSON.stringify(settings));
    else window.localStorage.removeItem(customizationKey);
  }, [customizationKey, isLoaded, settings]);

  function updateSettings(update: (current: TotalsSettings) => TotalsSettings) {
    setSettings((current) =>
      update(
        current
          ? { ...current, order: [...new Set([...current.order.filter((id) => rowIds.includes(id)), ...rowIds])] }
          : { order: [...new Set(rowIds)], visible: [...new Set(rowIds)], labels: {} },
      ),
    );
  }

  return (
    <TransactionSection
      number={number}
      title={title}
      actions={
        customizationKey ? (
          <ModuleDataEntryColumnSettingsButton
            align="right"
            columns={orderedIds.map((id) => ({ id, label: settings?.labels[id] ?? id, isVisible: visibleIds.includes(id) }))}
            onMoveColumn={(fromId, toId) =>
              updateSettings((current) => {
                const order = [...current.order];
                const fromIndex = order.indexOf(fromId);
                const toIndex = order.indexOf(toId);
                if (fromIndex < 0 || toIndex < 0) return current;
                order.splice(fromIndex, 1);
                order.splice(toIndex, 0, fromId);
                return { ...current, order };
              })
            }
            onResetColumns={() => setSettings(null)}
            onToggleColumnVisibility={(id, isVisible) =>
              updateSettings((current) => ({
                ...current,
                visible: isVisible ? [...new Set([...current.visible, id])] : current.visible.filter((visibleId) => visibleId !== id),
              }))
            }
            onUpdateColumnHeader={(id, label) => updateSettings((current) => ({ ...current, labels: { ...current.labels, [id]: label } }))}
          />
        ) : undefined
      }
      className={className}
      flush
      collapsible
      defaultCollapsed={defaultCollapsed}
    >
      <div
        className={
          summaryAside
            ? "grid gap-4 bg-offwhite/45 px-4 py-4 lg:grid-cols-[minmax(12rem,1fr)_minmax(20rem,36rem)]"
            : "bg-offwhite/45 px-4 py-4"
        }
      >
        {summaryAside}
        <dl className="ml-auto grid w-full max-w-xl grid-cols-2 gap-x-6 gap-y-1 text-sm tabular-nums">
          {visibleRowIds
            .map((id) => {
              const row = rows.find((candidate) => candidate.label === id);
              return row ? (
                <Fragment key={id}>
                  <dt className="text-black">{settings?.labels[id] ?? id}</dt>
                  <dd className="text-right text-black">{row.value}</dd>
                </Fragment>
              ) : null;
            })}
          <dt className="border-t border-darknavy/15 pt-2 font-bold text-black">{totalLabel}</dt>
          <dd className="border-t border-darknavy/15 pt-2 text-right text-sm font-bold text-black">{resolvedTotalValue}</dd>
        </dl>
        {children}
      </div>
    </TransactionSection>
  );
}

function parseTotalsSettings(value: unknown): TotalsSettings | null {
  if (Array.isArray(value) && value.every((label) => typeof label === "string")) {
    return { order: [], visible: value, labels: {} };
  }
  if (!value || typeof value !== "object") return null;
  const settings = value as Partial<TotalsSettings>;
  if (!Array.isArray(settings.order) || !settings.order.every((id) => typeof id === "string")) return null;
  if (!Array.isArray(settings.visible) || !settings.visible.every((id) => typeof id === "string")) return null;
  if (!settings.labels || typeof settings.labels !== "object" || Array.isArray(settings.labels)) return null;
  if (!Object.values(settings.labels).every((label) => typeof label === "string")) return null;
  return { order: settings.order, visible: settings.visible, labels: settings.labels };
}
