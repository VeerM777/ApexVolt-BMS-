"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Plus, Send, Trash2 } from "lucide-react";
import { submitEnquiry } from "./actions";
import { formatCurrency } from "@/lib/format";

interface ProductOption {
  id: string;
  sku: string;
  name: string;
  unit: string;
  sellingPrice: number;
  currentStock: number;
}

export function EnquiryForm({ products }: { products: ProductOption[] }) {
  const [status, setStatus] = useState<"idle" | "submitting" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<{ productId: string; quantity: string }[]>(
    [{ productId: products[0]?.id || "", quantity: "1" }]
  );

  const productMap = new Map(products.map((p) => [p.id, p]));
  const requestedTotals = new Map<string, number>();
  for (const item of items) {
    const qty = Number(item.quantity) || 0;
    requestedTotals.set(
      item.productId,
      (requestedTotals.get(item.productId) || 0) + qty
    );
  }
  const estimatedTotal = items.reduce((sum, item) => {
    const prod = productMap.get(item.productId);
    const qty = Number(item.quantity) || 0;
    return sum + (prod ? prod.sellingPrice * qty : 0);
  }, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setError(null);

    const parsedItems = items
      .map((i) => ({ productId: i.productId, quantity: Number(i.quantity) || 0 }))
      .filter((i) => i.productId && i.quantity > 0);

    const res = await submitEnquiry({
      name,
      company,
      email,
      phone,
      notes,
      items: parsedItems,
    });

    if (!res.ok) {
      setError(res.error || "Failed to submit enquiry.");
      setStatus("idle");
      return;
    }

    setName("");
    setCompany("");
    setEmail("");
    setPhone("");
    setNotes("");
    setItems([{ productId: products[0]?.id || "", quantity: "1" }]);
    setStatus("done");
  }

  if (status === "done") {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-700" />
        <h3 className="mt-3 text-lg font-semibold text-emerald-950">
          Product Enquiry Received
        </h3>
        <p className="mt-1 text-sm text-emerald-800">
          Your product &amp; quantity requirements have been saved directly into
          our BMS portal.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-4 rounded-lg bg-[#141413] px-4 py-2 text-xs font-medium text-white"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[#4a443d] mb-1">
            Full Name *
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Veer Modi"
            className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2.5 text-sm focus:border-[#9a6e24] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#4a443d] mb-1">
            Company Name
          </label>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Modi Industries"
            className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2.5 text-sm focus:border-[#9a6e24] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[#4a443d] mb-1">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2.5 text-sm focus:border-[#9a6e24] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#4a443d] mb-1">
            Phone Number *
          </label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2.5 text-sm focus:border-[#9a6e24] focus:outline-none"
          />
        </div>
      </div>

      {/* Structured Product & Quantity Rows */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-medium text-[#4a443d]">
            Select Products &amp; Quantity *
          </label>
          <button
            type="button"
            onClick={() =>
              setItems((prev) => [
                ...prev,
                { productId: products[0]?.id || "", quantity: "1" },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-[#9a6e24] hover:underline"
          >
            <Plus className="h-3.5 w-3.5" /> Add Product
          </button>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => {
            const prod = productMap.get(item.productId);
            const qtyNum = Number(item.quantity) || 0;
            const totalForProduct = requestedTotals.get(item.productId) || 0;
            const exceedsStock =
              prod !== undefined &&
              (qtyNum > prod.currentStock ||
                totalForProduct > prod.currentStock);

            return (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <select
                    required
                    value={item.productId}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx].productId = e.target.value;
                      setItems(next);
                    }}
                    className="min-w-0 flex-1 w-full truncate rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2.5 text-sm focus:border-[#9a6e24] focus:outline-none"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.sku}) — {formatCurrency(p.sellingPrice)} / {p.unit} (Avail: {p.currentStock})
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min={1}
                    required
                    value={item.quantity}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx].quantity = e.target.value;
                      setItems(next);
                    }}
                    aria-label="Quantity"
                    className={`w-20 shrink-0 rounded-lg border px-2.5 py-2.5 text-sm text-center focus:outline-none ${
                      exceedsStock
                        ? "border-rose-400 bg-rose-50 text-rose-800 font-semibold focus:border-rose-500"
                        : "border-[#e7e0d6] bg-[#faf8f4] focus:border-[#9a6e24]"
                    }`}
                  />

                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="shrink-0 rounded-lg border border-[#e7e0d6] p-2.5 text-[#6b6359] hover:bg-rose-50 hover:text-rose-700"
                      title="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {prod && exceedsStock ? (
                  <div className="flex items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      This item has only <strong>{prod.currentStock} {prod.unit}</strong> available in stock.
                    </span>
                  </div>
                ) : prod ? (
                  <div className="text-[11px] text-[#6b6359] px-0.5">
                    Available in stock: <strong className="text-[#181613]">{prod.currentStock} {prod.unit}</strong>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center justify-between rounded-lg border border-[#edd8ad] bg-[#fbf4e4] px-3.5 py-2 text-xs">
          <span className="font-medium text-[#9a6e24]">
            Estimated Quote Value (excl. GST)
          </span>
          <span className="font-bold text-[#181613]">
            {formatCurrency(estimatedTotal)}
          </span>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#4a443d] mb-1">
          Additional Notes (Optional)
        </label>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Delivery location or timeline (optional)"
          className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2.5 text-sm focus:border-[#9a6e24] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={status === "submitting" || products.length === 0}
        className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#292524] disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {status === "submitting" ? "Submitting..." : "Submit Enquiry"}
      </button>
    </form>
  );
}
