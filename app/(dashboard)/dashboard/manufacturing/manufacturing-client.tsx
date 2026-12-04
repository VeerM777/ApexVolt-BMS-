"use client";

import { useState } from "react";
import {
  BookOpen,
  Factory,
  History,
  Play,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  completeProductionOrder,
  createProductionOrder,
  removeBomComponent,
  upsertBomComponent,
} from "./actions";
import { formatDate } from "@/lib/format";

interface ProductOption {
  id: string;
  sku: string;
  name: string;
  type: string;
  unit: string;
  currentStock: number;
}

interface BomRow {
  id: string;
  finishedGoodId: string;
  rawMaterialId: string;
  quantityPerUnit: number;
  finishedGood: { name: string; sku: string; unit: string };
  rawMaterial: { name: string; sku: string; unit: string; currentStock: number };
}

interface ProdRow {
  id: string;
  orderNumber: string;
  finishedGoodId: string;
  targetQty: number;
  status: string;
  notes: string | null;
  createdAt: Date | string;
  completedAt: Date | string | null;
  finishedGood: { name: string; sku: string; unit: string };
}

interface ConsumptionRow {
  id: string;
  changeQty: number;
  balanceAfter: number;
  reason: string;
  reference: string | null;
  notes: string | null;
  createdAt: Date | string;
  product: { name: string; unit: string };
}

export function ManufacturingClient({
  products,
  bomItems,
  productionOrders,
  consumptionLogs,
}: {
  products: ProductOption[];
  bomItems: BomRow[];
  productionOrders: ProdRow[];
  consumptionLogs: ConsumptionRow[];
}) {
  const [tab, setTab] = useState<"bom" | "orders" | "consumption">("bom");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<"bom" | "order" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const finishedGoods = products.filter((p) => p.type === "FINISHED_GOOD");
  const rawMaterials = products.filter((p) => p.type === "RAW_MATERIAL");

  const activeRecipesCount = new Set(bomItems.map((b) => b.finishedGoodId)).size;
  const plannedCount = productionOrders.filter((p) => p.status === "PLANNED").length;
  const completedCount = productionOrders.filter((p) => p.status === "COMPLETED").length;

  const q = search.trim().toLowerCase();

  async function handleBomSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await upsertBomComponent(new FormData(e.currentTarget));
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Failed to save BOM.");
      return;
    }
    setModal(null);
  }

  async function handleOrderSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await createProductionOrder(new FormData(e.currentTarget));
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Failed to create production order.");
      return;
    }
    setModal(null);
    setTab("orders");
  }

  async function handleComplete(orderId: string) {
    setBusyId(orderId);
    setError(null);
    const res = await completeProductionOrder(orderId);
    setBusyId(null);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  }

  return (
    <div className="space-y-5">
      {/* Hero Header Card matching reference screenshot */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3 py-1 text-xs font-medium text-[#9a6e24]">
              <Factory className="h-3.5 w-3.5" />
              Factory Manufacturing &amp; Production Control
            </span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight">
              BOM Recipes, Production Runs &amp; Stock Consumption
            </h1>
            <p className="mt-1 text-sm text-[#6b6359]">
              Manage Bill of Materials (BOM) recipes, raw material consumption, and finished goods handoff.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setModal("bom");
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#292524]"
            >
              <BookOpen className="h-3.5 w-3.5" /> Define BOM Recipe
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setModal("order");
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-4 py-2.5 text-xs font-medium text-[#181613] hover:bg-[#f3ede3]"
            >
              <Plus className="h-3.5 w-3.5" /> Schedule Run
            </button>
          </div>
        </div>
      </div>

      {/* 4-Card KPI Strip matching reference screenshot */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a7c68]">
            Active BOM Recipes
          </div>
          <div className="mt-1.5 text-2xl font-bold">
            {activeRecipesCount} Recipes
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9a6e24]">
            Planned Production Jobs
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#9a6e24]">
            {plannedCount} Active Runs
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Completed Production Orders
          </div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700">
            {completedCount} Work Orders
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9a6e24]">
            Factory Output Completion
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#9a6e24]">
            100% Yield
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Horizontal Icon Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#e7e0d6]">
        {[
          { id: "bom", label: `Bill of Materials (BOM) (${bomItems.length})`, icon: BookOpen },
          { id: "orders", label: `Production Work Orders (${productionOrders.length})`, icon: Users },
          { id: "consumption", label: `Material Consumption & Output (${consumptionLogs.length})`, icon: History },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                active
                  ? "border-[#9a6e24] text-[#181613] bg-white rounded-t-lg"
                  : "border-transparent text-[#6b6359] hover:text-[#181613]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a7c68]" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search BOMs, work orders, or materials..."
          className="w-full rounded-xl border border-[#e7e0d6] bg-white py-2.5 pl-10 pr-4 text-xs focus:border-[#9a6e24] focus:outline-none"
        />
      </div>

      {/* Tab Content */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-5 shadow-sm overflow-x-auto">
        {tab === "bom" && (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">Finished Good</th>
                <th className="py-2.5 pr-4">Raw Material Component</th>
                <th className="py-2.5 pr-4 text-right">Qty / Unit</th>
                <th className="py-2.5 pr-4 text-right">Available Raw Stock</th>
                <th className="py-2.5 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {bomItems
                .filter(
                  (b) =>
                    !q ||
                    b.finishedGood.name.toLowerCase().includes(q) ||
                    b.rawMaterial.name.toLowerCase().includes(q)
                )
                .map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-4 font-semibold">
                      {b.finishedGood.name}{" "}
                      <span className="font-mono text-[11px] text-[#6b6359]">
                        ({b.finishedGood.sku})
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      {b.rawMaterial.name}{" "}
                      <span className="font-mono text-[11px] text-[#6b6359]">
                        ({b.rawMaterial.sku})
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-right font-semibold">
                      {b.quantityPerUnit} {b.rawMaterial.unit}
                    </td>
                    <td className="py-3 pr-4 text-right">
                      {b.rawMaterial.currentStock} {b.rawMaterial.unit}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => removeBomComponent(b.id)}
                        className="rounded p-1 text-[#6b6359] hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {tab === "orders" && (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">Work Order</th>
                <th className="py-2.5 pr-4">Finished Good</th>
                <th className="py-2.5 pr-4 text-right">Target Qty</th>
                <th className="py-2.5 pr-4">BOM Availability</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {productionOrders
                .filter(
                  (o) =>
                    !q ||
                    o.orderNumber.toLowerCase().includes(q) ||
                    o.finishedGood.name.toLowerCase().includes(q)
                )
                .map((o) => {
                  const recipe = bomItems.filter(
                    (b) => b.finishedGoodId === o.finishedGoodId
                  );
                  const missing = recipe.filter(
                    (r) =>
                      r.rawMaterial.currentStock < r.quantityPerUnit * o.targetQty
                  );

                  return (
                    <tr key={o.id}>
                      <td className="py-3 pr-4 font-mono font-semibold">
                        {o.orderNumber}
                      </td>
                      <td className="py-3 pr-4 font-medium">
                        {o.finishedGood.name}
                      </td>
                      <td className="py-3 pr-4 text-right font-semibold">
                        {o.targetQty} {o.finishedGood.unit}
                      </td>
                      <td className="py-3 pr-4">
                        {o.status === "COMPLETED" ? (
                          <span className="text-[#6b6359]">Consumed</span>
                        ) : missing.length === 0 ? (
                          <span className="text-emerald-700 font-medium">
                            All Raw Materials Ready
                          </span>
                        ) : (
                          <span className="text-rose-700 font-medium">
                            Shortage: {missing.map((m) => m.rawMaterial.name).join(", ")}
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                            o.status === "COMPLETED"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-[#fbf4e4] text-[#9a6e24] border-[#edd8ad]"
                          }`}
                        >
                          {o.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {o.status === "PLANNED" && (
                          <button
                            type="button"
                            disabled={busyId === o.id}
                            onClick={() => handleComplete(o.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#292524] disabled:opacity-60"
                          >
                            <Play className="h-3 w-3" />{" "}
                            {busyId === o.id ? "Running..." : "Complete Run"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        )}

        {tab === "consumption" && (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Reference</th>
                <th className="py-2.5 pr-4">Material / Product</th>
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4 text-right">Qty</th>
                <th className="py-2.5 text-right">Balance After</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {consumptionLogs.map((l) => (
                <tr key={l.id}>
                  <td className="py-3 pr-4 text-[#6b6359]">{formatDate(l.createdAt)}</td>
                  <td className="py-3 pr-4 font-mono">{l.reference || "-"}</td>
                  <td className="py-3 pr-4 font-medium">{l.product.name}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded border border-[#e7e0d6] bg-[#faf8f4] px-2 py-0.5 text-[10px]">
                      {l.reason}
                    </span>
                  </td>
                  <td
                    className={`py-3 pr-4 text-right font-semibold ${
                      l.changeQty >= 0 ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {l.changeQty >= 0 ? `+${l.changeQty}` : l.changeQty} {l.product.unit}
                  </td>
                  <td className="py-3 text-right">
                    {l.balanceAfter} {l.product.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Define BOM Modal */}
      {modal === "bom" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Add / Update BOM Component</h3>
              <button type="button" onClick={() => setModal(null)}>
                <X className="h-4 w-4 text-[#6b6359]" />
              </button>
            </div>
            {error && (
              <div className="mt-3 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}
            <form onSubmit={handleBomSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Finished Good</label>
                <select name="finishedGoodId" required className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm">
                  {finishedGoods.map((fg) => (
                    <option key={fg.id} value={fg.id}>
                      {fg.sku} — {fg.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Raw Material Required</label>
                <select name="rawMaterialId" required className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm">
                  {rawMaterials.map((rm) => (
                    <option key={rm.id} value={rm.id}>
                      {rm.sku} — {rm.name} ({rm.unit})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Quantity Needed per 1 Finished Unit
                </label>
                <input
                  name="quantityPerUnit"
                  type="number"
                  step="0.01"
                  min="0.01"
                  defaultValue="1"
                  required
                  className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" disabled={loading} className="w-full rounded-lg bg-[#141413] py-2.5 text-sm font-medium text-white">
                {loading ? "Saving..." : "Save BOM Component"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Production Order Modal */}
      {modal === "order" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Schedule Production Run</h3>
              <button type="button" onClick={() => setModal(null)}>
                <X className="h-4 w-4 text-[#6b6359]" />
              </button>
            </div>
            {error && (
              <div className="mt-3 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}
            <form onSubmit={handleOrderSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Finished Good</label>
                <select name="finishedGoodId" required className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm">
                  {finishedGoods.map((fg) => (
                    <option key={fg.id} value={fg.id}>
                      {fg.sku} — {fg.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Target Quantity</label>
                <input
                  name="targetQty"
                  type="number"
                  min="1"
                  defaultValue="5"
                  required
                  className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Notes</label>
                <input name="notes" placeholder="Batch run notes" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
              </div>
              <button type="submit" disabled={loading} className="w-full rounded-lg bg-[#141413] py-2.5 text-sm font-medium text-white">
                {loading ? "Scheduling..." : "Create Work Order"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
