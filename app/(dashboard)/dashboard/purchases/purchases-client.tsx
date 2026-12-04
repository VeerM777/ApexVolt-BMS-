"use client";

import { useState } from "react";
import { CheckCircle2, PackageCheck, Plus, Truck, X } from "lucide-react";
import { createPurchaseOrder, receivePurchaseOrder } from "./actions";
import { formatCurrency, formatDate } from "@/lib/format";

interface PoRow {
  id: string;
  poNumber: string;
  status: string;
  totalAmount: number;
  notes: string | null;
  createdAt: Date | string;
  receivedAt: Date | string | null;
  supplier: { name: string };
  items: { id: string; quantity: number; unitCost: number; product: { name: string; unit: string } }[];
}

export function PurchasesClient({
  orders,
  suppliers,
  products,
}: {
  orders: PoRow[];
  suppliers: { id: string; name: string }[];
  products: { id: string; name: string; costPrice: number; currentStock: number; unit: string }[];
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [supplierId, setSupplierId] = useState(suppliers[0]?.id || "");
  const [notes, setNotes] = useState("");
  const [lines, setLines] = useState<{ productId: string; quantity: string }[]>([
    { productId: products[0]?.id || "", quantity: "10" },
  ]);

  const orderedCount = orders.filter((o) => o.status === "ORDERED").length;
  const receivedCount = orders.filter((o) => o.status === "RECEIVED").length;
  const totalSpend = orders.reduce((s, o) => s + o.totalAmount, 0);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await createPurchaseOrder({
      supplierId,
      notes,
      items: lines
        .map((l) => ({ productId: l.productId, quantity: Number(l.quantity) || 0 }))
        .filter((l) => l.productId && l.quantity > 0),
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Failed to create PO.");
      return;
    }
    setLines([{ productId: products[0]?.id || "", quantity: "10" }]);
    setNotes("");
    setModalOpen(false);
  }

  async function handleReceive(poId: string) {
    setBusyId(poId);
    setError(null);
    const res = await receivePurchaseOrder(poId);
    setBusyId(null);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  }

  return (
    <div className="space-y-5">
      {/* Hero Card */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3 py-1 text-xs font-medium text-[#9a6e24]">
              <Truck className="h-3.5 w-3.5" />
              Procurement &amp; Supplier Receiving
            </span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight">
              Purchase Orders &amp; Goods Receipt
            </h1>
            <p className="mt-1 text-sm text-[#6b6359]">
              Issue vendor purchase orders and receive incoming stock directly into inventory.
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
            <Plus className="h-4 w-4" /> New Purchase Order
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9a6e24]">
            Awaiting Delivery
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#9a6e24]">
            {orderedCount} Open POs
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Received into Stock
          </div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700">
            {receivedCount} Completed
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a7c68]">
            Total Procurement
          </div>
          <div className="mt-1.5 text-2xl font-bold">{formatCurrency(totalSpend)}</div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* PO Table */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-5 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
              <th className="py-2.5 pr-4">PO Number</th>
              <th className="py-2.5 pr-4">Supplier</th>
              <th className="py-2.5 pr-4">Items</th>
              <th className="py-2.5 pr-4">Date</th>
              <th className="py-2.5 pr-4 text-right">Amount</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ebe2]">
            {orders.map((po) => (
              <tr key={po.id}>
                <td className="py-3 pr-4 font-mono font-semibold">{po.poNumber}</td>
                <td className="py-3 pr-4 font-medium">{po.supplier.name}</td>
                <td className="py-3 pr-4 text-[#6b6359]">
                  {po.items.map((i) => `${i.quantity} ${i.product.unit} ${i.product.name}`).join(", ")}
                </td>
                <td className="py-3 pr-4 text-[#6b6359]">
                  {formatDate(po.createdAt)}
                </td>
                <td className="py-3 pr-4 text-right font-semibold">
                  {formatCurrency(po.totalAmount)}
                </td>
                <td className="py-3 pr-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                      po.status === "RECEIVED"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-[#fbf4e4] text-[#9a6e24] border-[#edd8ad]"
                    }`}
                  >
                    {po.status}
                  </span>
                </td>
                <td className="py-3 text-right">
                  {po.status === "ORDERED" ? (
                    <button
                      type="button"
                      disabled={busyId === po.id}
                      onClick={() => handleReceive(po.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#292524] disabled:opacity-60"
                    >
                      <PackageCheck className="h-3.5 w-3.5" />{" "}
                      {busyId === po.id ? "Receiving..." : "Mark Received"}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Stocked
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create PO Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">New Purchase Order</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#6b6359]" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Supplier</label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium">Materials to Order</label>
                  <button
                    type="button"
                    onClick={() =>
                      setLines((prev) => [
                        ...prev,
                        { productId: products[0]?.id || "", quantity: "10" },
                      ])
                    }
                    className="text-xs font-medium text-[#9a6e24]"
                  >
                    + Add Item
                  </button>
                </div>
                <div className="space-y-2">
                  {lines.map((line, idx) => (
                    <div key={idx} className="flex gap-2">
                      <select
                        value={line.productId}
                        onChange={(e) => {
                          const next = [...lines];
                          next[idx].productId = e.target.value;
                          setLines(next);
                        }}
                        className="min-w-0 flex-1 w-full truncate rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-xs"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({formatCurrency(p.costPrice)} | Cur: {p.currentStock} {p.unit})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        required
                        value={line.quantity}
                        onChange={(e) => {
                          const next = [...lines];
                          next[idx].quantity = e.target.value;
                          setLines(next);
                        }}
                        className="w-20 shrink-0 rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-xs text-center"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Notes</label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Urgent restock or delivery note"
                  className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#141413] py-2.5 text-sm font-medium text-white"
              >
                {loading ? "Creating..." : "Issue Purchase Order"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
