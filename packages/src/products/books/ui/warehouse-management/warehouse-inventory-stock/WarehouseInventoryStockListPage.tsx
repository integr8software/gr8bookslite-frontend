"use client";

import { ArrowDownLeft, ArrowUpRight, Boxes, History, MapPin, Search } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  WarehouseInventoryStockActionLabel,
  WarehouseInventoryStockDescription,
  WarehouseInventoryStockTitle,
} from "@gr8books/frontend/products/books/constants/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockConstants";
import { useWarehouseInventoryStockListPage } from "@gr8books/frontend/products/books/hooks/warehouse-management/warehouse-inventory-stock/useWarehouseInventoryStockListPage";
import type { WarehouseInventoryStockMovement } from "@gr8books/frontend/products/books/types/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockTypes";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { WarehouseInventoryStockTable } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockTable";
import { WarehouseInventoryStockScopeSwitcher } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockScopeSwitcher";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function WarehouseInventoryStockListPage() {
  const page = useWarehouseInventoryStockListPage();
  const [openingWarehouseId, setOpeningWarehouseId] = useState("");
  const [openingItemId, setOpeningItemId] = useState("");
  const [openingQuantity, setOpeningQuantity] = useState("");
  function selectOpening(warehouseId: string, itemId: string) {
    setOpeningWarehouseId(warehouseId);
    setOpeningItemId(itemId);
    setOpeningQuantity(String(page.stocks.find((stock) => stock.warehouseId === warehouseId && stock.itemId === itemId)?.openingQuantity ?? ""));
  }
  async function saveOpening(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await page.saveOpening({ warehouseId: openingWarehouseId, itemId: openingItemId, quantity: openingQuantity });
      toast.success("Opening stock saved.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save opening stock."));
    }
  }
  const hasActiveFilters =
    page.query.trim().length > 0 ||
    page.statusFilter !== "Active" ||
    page.warehouseFilter !== "All";

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={WarehouseInventoryStockTitle}
        description={WarehouseInventoryStockDescription}
        eyebrow={
          <>
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            Warehouse management
          </>
        }
        actions={
          <button
            type="button"
            className={moduleHeaderActionClassNames.primary}
            onClick={page.refreshRecords}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            {WarehouseInventoryStockActionLabel}
          </button>
        }
      />
      <WarehouseInventoryStockScopeSwitcher
        value={page.warehouseFilter}
        warehouses={page.warehouses}
        onChange={page.setWarehouseFilter}
      />
      {page.canEditOpening ? (
        <form onSubmit={saveOpening} className="grid gap-3 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm md:grid-cols-[1fr_1fr_10rem_auto] md:items-end">
          <label className="grid gap-1 text-sm font-medium text-darknavy">Warehouse
            <select required value={openingWarehouseId} onChange={(event) => selectOpening(event.target.value, openingItemId)} className="rounded border border-darknavy/20 p-2">
              <option value="">Select warehouse</option>
              {page.warehouses.map((warehouse) => <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium text-darknavy">Item
            <select required value={openingItemId} onChange={(event) => selectOpening(openingWarehouseId, event.target.value)} className="rounded border border-darknavy/20 p-2">
              <option value="">Select item</option>
              {page.items.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.name}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium text-darknavy">Opening Qty
            <input required type="number" min="0" step="0.000001" value={openingQuantity} onChange={(event) => setOpeningQuantity(event.target.value)} className="rounded border border-darknavy/20 p-2" />
          </label>
          <button type="submit" disabled={page.openingIsSaving} className={moduleHeaderActionClassNames.primary}>{page.openingIsSaving ? "Saving…" : "Save opening"}</button>
        </form>
      ) : null}
      <InventoryStockSummary page={page} />
      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <WarehouseInventoryStockTable page={page} hasActiveFilters={hasActiveFilters} />
        <StockMovementPanel movements={createMovementRows(page)} />
      </section>
    </section>
  );
}

function InventoryStockSummary({ page }: { page: ReturnType<typeof useWarehouseInventoryStockListPage> }) {
  const totals = page.filteredRecords.reduce(
    (summary, record) => {
      summary.onHand += Number(record.values[4] ?? 0);
      summary.delivered += Number(record.values[5] ?? 0);
      summary.opening += Number(record.values[6] ?? 0);
      summary.warehouses.add(record.warehouseId);

      return summary;
    },
    {
      opening: 0,
      onHand: 0,
      delivered: 0,
      warehouses: new Set<string>(),
    },
  );

  const cards = [
    {
      icon: Boxes,
      label: "On hand",
      value: totals.onHand.toLocaleString(),
      detail: `${totals.opening.toLocaleString()} opening quantity`,
    },
    {
      icon: MapPin,
      label: "Warehouses",
      value: totals.warehouses.size.toLocaleString(),
      detail: "Warehouses with opening stock in view",
    },
    {
      icon: ArrowUpRight,
      label: "Delivered",
      value: totals.delivered.toLocaleString(),
      detail: "Quantity in posted Delivery Receipts",
    },
  ];

  return (
    <div className="grid gap-3 md:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <section key={card.label} className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-skyblue/10 text-skyblue">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase text-darknavy/45">{card.label}</p>
                <p className="mt-1 text-2xl font-bold text-darknavy">{card.value}</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-5 text-darknavy/55">{card.detail}</p>
          </section>
        );
      })}
    </div>
  );
}

function StockMovementPanel({ movements }: { movements: WarehouseInventoryStockMovement[] }) {
  return (
    <aside className="rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <div className="border-b border-darknavy/10 p-4">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-skyblue" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-darknavy">Stock Movement History</h2>
        </div>
        <p className="mt-1 text-xs text-darknavy/50">Latest movement rows for the selected warehouse scope.</p>
      </div>
      <div className="grid max-h-[38rem] gap-3 overflow-auto p-4">
        {movements.length > 0 ? (
          movements.map((movement) => (
            <article key={movement.id} className="rounded-md border border-darknavy/10 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-darknavy">{movement.item}</p>
                  <p className="mt-1 text-xs text-darknavy/45">{movement.referenceNumber} - {movement.transactionType}</p>
                </div>
                <span className="text-xs font-semibold text-darknavy/45">{movement.date}</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <MovementMetric icon={ArrowDownLeft} label="In" value={movement.quantityIn} tone="in" />
                <MovementMetric icon={ArrowUpRight} label="Out" value={movement.quantityOut} tone="out" />
                <MovementMetric icon={Boxes} label="Balance" value={movement.balance} tone="balance" />
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-md border border-dashed border-darknavy/15 p-5 text-center text-sm text-darknavy/55">
            No stock movement history in this scope.
          </div>
        )}
      </div>
    </aside>
  );
}

function MovementMetric({
  icon: Icon,
  label,
  tone,
  value,
}: {
  icon: typeof Boxes;
  label: string;
  tone: "balance" | "in" | "out";
  value: number;
}) {
  const toneClassName =
    tone === "in" ? "text-emerald-600" : tone === "out" ? "text-coralpink" : "text-skyblue";

  return (
    <span className="rounded-md bg-offwhite px-2 py-1.5">
      <span className={`flex items-center gap-1 font-semibold ${toneClassName}`}>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {value.toLocaleString()}
      </span>
      <span className="mt-0.5 block text-darknavy/45">{label}</span>
    </span>
  );
}

function createMovementRows(page: ReturnType<typeof useWarehouseInventoryStockListPage>) {
  const warehouseIds =
    page.warehouseFilter === "All" ? new Set(page.warehouses.map((warehouse) => warehouse.id)) : new Set([page.warehouseFilter]);
  const recordedMovements = page.warehouses
    .filter((warehouse) => warehouseIds.has(warehouse.id))
    .flatMap((warehouse) => warehouse.movements);

  return recordedMovements.sort((first, second) => second.date.localeCompare(first.date)).slice(0, 12);
}
