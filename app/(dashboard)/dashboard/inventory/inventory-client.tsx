"use client";

import { useState } from "react";
import { AlertTriangle, Boxes, History, Plus, Search, X } from "lucide-react";
import { adjustInventoryStock } from "./actions";
import { formatCurrency, formatDate } from "@/lib/format";

interface ProductRow {
  id: string;
  sku: string;
  name: string;
  type: string;
  unit: string;
  costPrice: number;
  currentStock: number;
  reorderLevel: number;
}

interface MovementRow {
  id: string;
  changeQty: number;
  balanceAfter: number;
  reason: string;
  reference: string | null;
  notes: string | null;
  createdAt: Date | string;
  product: { name: string; sku: string; unit: string };
}

export function InventoryClient({
  products,
  movements,
}: {
  products: ProductRow[];
  movements: MovementRow[];
}) {
  const [tab, setTab] = useState<"stock" | "low" | "ledger">("stock");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const lowStock = products.filter((p) => p.currentStock <= p.reorderLevel);
  const totalValue = products.reduce(
    (sum, p) => sum + p.currentStock * p.costPrice,
    0
  );

  const q = search.trim().toLowerCase();
  const visibleProducts = (tab === "low" ? lowStock : products).filter(
    (p) => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
  );
  const visibleMovements = movements.filter(
    (m) =>
      !q ||
      m.product.name.toLowerCase().includes(q) ||
      (m.reference || "").toLowerCase().includes(q)
  );

  async function handleAdjust(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await adjustInventoryStock(new FormData(e.currentTarget));
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Failed to adjust stock.");
      return;
    }
    setModalOpen(false);
  }

  return (
    <div className="space-y-5">
      {/* Hero Card */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3 py-1 text-xs font-medium text-[#9a6e24]">
              <Boxes className="h-3.5 w-3.5" />
              Real-Time Stock &amp; Audit Ledger
            </span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight">
              Inventory Control &amp; Movement History
            </h1>
            <p className="mt-1 text-sm text-[#6b6359]">
              Every purchase, sale dispatch, and BOM production run records an immutable audit entry.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#292524]"
          >
            <Plus className="h-4 w-4" /> Stock Adjustment
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a7c68]">
            Tracked SKUs
          </div>
          <div className="mt-1.5 text-2xl font-bold">{products.length} Items</div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9a6e24]">
            Inventory Valuation
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#9a6e24]">
            {formatCurrency(totalValue)}
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">
            Below Reorder Level
          </div>
          <div className="mt-1.5 text-2xl font-bold text-rose-700">
            {lowStock.length} Alerts
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Audit Transactions
          </div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700">
            {movements.length} Logs
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#e7e0d6]">
        {[
          { id: "stock", label: `All Stock (${products.length})`, icon: Boxes },
          { id: "low", label: `Low Stock Alerts (${lowStock.length})`, icon: AlertTriangle },
          { id: "ledger", label: `Movement Ledger (${movements.length})`, icon: History },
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

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a7c68]" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search SKU, product name, or reference..."
          className="w-full rounded-xl border border-[#e7e0d6] bg-white py-2.5 pl-10 pr-4 text-xs focus:border-[#9a6e24] focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-5 shadow-sm overflow-x-auto">
        {tab !== "ledger" ? (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">SKU</th>
                <th className="py-2.5 pr-4">Product</th>
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4 text-right">Current Stock</th>
                <th className="py-2.5 pr-4 text-right">Reorder Level</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {visibleProducts.map((p) => {
                const isLow = p.currentStock <= p.reorderLevel;
                return (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-mono text-[#6b6359]">{p.sku}</td>
                    <td className="py-3 pr-4 font-semibold">{p.name}</td>
                    <td className="py-3 pr-4 text-[#6b6359]">
                      {p.type === "FINISHED_GOOD" ? "Finished Good" : "Raw Material"}
                    </td>
                    <td className="py-3 pr-4 text-right font-bold">
                      {p.currentStock} {p.unit}
                    </td>
                    <td className="py-3 pr-4 text-right text-[#6b6359]">
                      {p.reorderLevel} {p.unit}
                    </td>
                    <td className="py-3 text-right">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                          isLow
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {isLow ? "Low Stock" : "Healthy"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Product</th>
                <th className="py-2.5 pr-4">Reason</th>
                <th className="py-2.5 pr-4">Reference</th>
                <th className="py-2.5 pr-4">Notes</th>
                <th className="py-2.5 pr-4 text-right">Qty Change</th>
                <th className="py-2.5 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {visibleMovements.map((m) => (
                <tr key={m.id}>
                  <td className="py-3 pr-4 text-[#6b6359]">
                    {formatDate(m.createdAt)}
                  </td>
                  <td className="py-3 pr-4 font-semibold">{m.product.name}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded border border-[#e7e0d6] bg-[#faf8f4] px-2 py-0.5 text-[10px] font-medium">
                      {m.reason}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-[#6b6359]">
                    {m.reference || "-"}
                  </td>
                  <td className="py-3 pr-4 text-[#6b6359]">{m.notes || "-"}</td>
                  <td
                    className={`py-3 pr-4 text-right font-semibold ${
                      m.changeQty >= 0 ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {m.changeQty >= 0 ? `+${m.changeQty}` : m.changeQty}{" "}
                    {m.product.unit}
                  </td>
                  <td className="py-3 text-right font-medium">
                    {m.balanceAfter} {m.product.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Adjustment Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Manual Stock Adjustment</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#6b6359]" />
              </button>
            </div>
            {error && (
              <div className="mt-3 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}
            <form onSubmit={handleAdjust} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Product *</label>
                <select
                  name="productId"
                  required
                  className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku} — {p.name} (Stock: {p.currentStock} {p.unit})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Quantity Change (+ to add, - to deduct) *
                </label>
                <input
                  name="changeQty"
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 10 or -2"
                  className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Reason Note *</label>
                <input
                  name="notes"
                  required
                  placeholder="e.g. Physical stock audit correction"
                  className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#141413] py-2.5 text-sm font-medium text-white"
              >
                {loading ? "Updating..." : "Apply Stock Adjustment"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
