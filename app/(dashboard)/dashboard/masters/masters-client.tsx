"use client";

import { useState } from "react";
import { Boxes, Building2, Database, Plus, Search, Users, X } from "lucide-react";
import {
  createCustomer,
  createProduct,
  createSupplier,
  toggleProductWebsite,
} from "./actions";
import { formatCurrency } from "@/lib/format";

interface ProductRow {
  id: string;
  sku: string;
  name: string;
  category: string;
  type: string;
  unit: string;
  costPrice: number;
  sellingPrice: number;
  currentStock: number;
  reorderLevel: number;
  showOnWebsite: boolean;
}

interface PartyRow {
  id: string;
  code: string;
  name: string;
  email: string | null;
  phone: string | null;
  gstin: string | null;
  city: string | null;
}

export function MastersClient({
  products,
  customers,
  suppliers,
  initialQuery = "",
}: {
  products: ProductRow[];
  customers: PartyRow[];
  suppliers: PartyRow[];
  initialQuery?: string;
}) {
  const [tab, setTab] = useState<"products" | "customers" | "suppliers">("products");
  const [search, setSearch] = useState(initialQuery);
  const [modal, setModal] = useState<"product" | "customer" | "supplier" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const q = search.trim().toLowerCase();

  const filteredProducts = products.filter(
    (p) =>
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
  );
  const filteredCustomers = customers.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      (c.city || "").toLowerCase().includes(q)
  );
  const filteredSuppliers = suppliers.filter(
    (s) =>
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      (s.city || "").toLowerCase().includes(q)
  );

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>,
    fn: (fd: FormData) => Promise<{ ok: boolean; error?: string }>
  ) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fn(new FormData(e.currentTarget));
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Operation failed.");
      return;
    }
    setModal(null);
  }

  return (
    <div className="space-y-5">
      {/* Hero Header Card */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3 py-1 text-xs font-medium text-[#9a6e24]">
              <Database className="h-3.5 w-3.5" />
              Centralized Master Data Registry
            </span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight">
              Products, Customers &amp; Suppliers
            </h1>
            <p className="mt-1 text-sm text-[#6b6359]">
              Single source of truth shared across Sales, Purchases, Manufacturing, and the Public Website.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setModal("product");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#292524]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Product
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setModal("customer");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2.5 text-xs font-medium text-[#181613] hover:bg-[#f3ede3]"
            >
              + Customer
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setModal("supplier");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2.5 text-xs font-medium text-[#181613] hover:bg-[#f3ede3]"
            >
              + Supplier
            </button>
          </div>
        </div>
      </div>

      {/* 4-Card KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a7c68]">
            Total SKUs
          </div>
          <div className="mt-1.5 text-2xl font-bold">{products.length} Items</div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9a6e24]">
            Finished / Website Live
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#9a6e24]">
            {products.filter((p) => p.showOnWebsite).length} Published
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Active Customers
          </div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700">
            {customers.length} Parties
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a7c68]">
            Approved Suppliers
          </div>
          <div className="mt-1.5 text-2xl font-bold">
            {suppliers.length} Vendors
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e7e0d6]">
        {[
          { id: "products", label: `Products (${products.length})`, icon: Boxes },
          { id: "customers", label: `Customers (${customers.length})`, icon: Users },
          { id: "suppliers", label: `Suppliers (${suppliers.length})`, icon: Building2 },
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
          placeholder={`Search ${tab}...`}
          className="w-full rounded-xl border border-[#e7e0d6] bg-white py-2.5 pl-10 pr-4 text-xs focus:border-[#9a6e24] focus:outline-none"
        />
      </div>

      {/* Tab Content */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-5 shadow-sm overflow-x-auto">
        {tab === "products" && (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">SKU</th>
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4 text-right">Cost</th>
                <th className="py-2.5 pr-4 text-right">Sell Price</th>
                <th className="py-2.5 pr-4 text-right">Stock</th>
                <th className="py-2.5 text-right">Public Website</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {filteredProducts.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4 font-mono text-[#6b6359]">{p.sku}</td>
                  <td className="py-3 pr-4">
                    <div className="font-semibold">{p.name}</div>
                    <div className="text-[11px] text-[#6b6359]">{p.category}</div>
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                        p.type === "FINISHED_GOOD"
                          ? "bg-[#fbf4e4] text-[#9a6e24] border border-[#edd8ad]"
                          : "bg-[#faf8f4] text-[#575047] border border-[#e7e0d6]"
                      }`}
                    >
                      {p.type === "FINISHED_GOOD" ? "Finished Good" : "Raw Material"}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right">{formatCurrency(p.costPrice)}</td>
                  <td className="py-3 pr-4 text-right font-medium">
                    {formatCurrency(p.sellingPrice)}
                  </td>
                  <td className="py-3 pr-4 text-right font-semibold">
                    {p.currentStock} {p.unit}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleProductWebsite(p.id, !p.showOnWebsite)}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                        p.showOnWebsite
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-[#faf8f4] text-[#6b6359] border-[#e7e0d6]"
                      }`}
                    >
                      {p.showOnWebsite ? "Published" : "Hidden"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === "customers" && (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">Code</th>
                <th className="py-2.5 pr-4">Customer Name</th>
                <th className="py-2.5 pr-4">City</th>
                <th className="py-2.5 pr-4">Phone</th>
                <th className="py-2.5">GSTIN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {filteredCustomers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 pr-4 font-mono text-[#6b6359]">{c.code}</td>
                  <td className="py-3 pr-4">
                    <div className="font-semibold">{c.name}</div>
                    <div className="text-[11px] text-[#6b6359]">{c.email || "-"}</div>
                  </td>
                  <td className="py-3 pr-4">{c.city || "-"}</td>
                  <td className="py-3 pr-4">{c.phone || "-"}</td>
                  <td className="py-3 font-mono text-[#6b6359]">{c.gstin || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === "suppliers" && (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">Code</th>
                <th className="py-2.5 pr-4">Supplier Name</th>
                <th className="py-2.5 pr-4">City</th>
                <th className="py-2.5 pr-4">Phone</th>
                <th className="py-2.5">GSTIN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {filteredSuppliers.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 pr-4 font-mono text-[#6b6359]">{s.code}</td>
                  <td className="py-3 pr-4">
                    <div className="font-semibold">{s.name}</div>
                    <div className="text-[11px] text-[#6b6359]">{s.email || "-"}</div>
                  </td>
                  <td className="py-3 pr-4">{s.city || "-"}</td>
                  <td className="py-3 pr-4">{s.phone || "-"}</td>
                  <td className="py-3 font-mono text-[#6b6359]">{s.gstin || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Product Modal */}
      {modal === "product" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Add New Product / Material</h3>
              <button type="button" onClick={() => setModal(null)}>
                <X className="h-4 w-4 text-[#6b6359]" />
              </button>
            </div>
            {error && (
              <div className="mt-3 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}
            <form onSubmit={(e) => handleSubmit(e, createProduct)} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">SKU *</label>
                  <input name="sku" required placeholder="FG-PNL-500" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Category *</label>
                  <input name="category" required defaultValue="Control Panels" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Product Name *</label>
                <input name="name" required placeholder="e.g. Automatic Voltage Stabilizer" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Type</label>
                  <select name="type" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm">
                    <option value="FINISHED_GOOD">FINISHED_GOOD</option>
                    <option value="RAW_MATERIAL">RAW_MATERIAL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Unit</label>
                  <select name="unit" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm">
                    <option value="PCS">PCS</option>
                    <option value="KG">KG</option>
                    <option value="MTR">MTR</option>
                    <option value="BOX">BOX</option>
                    <option value="LTR">LTR</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Cost Price (₹)</label>
                  <input name="costPrice" type="number" step="0.01" defaultValue="0" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Selling Price (₹)</label>
                  <input name="sellingPrice" type="number" step="0.01" defaultValue="0" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Opening Stock</label>
                  <input name="currentStock" type="number" step="0.01" defaultValue="0" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Reorder Alert Level</label>
                  <input name="reorderLevel" type="number" step="0.01" defaultValue="10" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <textarea name="description" rows={2} className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
              </div>
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" name="showOnWebsite" />
                Publish this product on the public website catalog
              </label>
              <button type="submit" disabled={loading} className="w-full rounded-lg bg-[#141413] py-2.5 text-sm font-medium text-white">
                {loading ? "Saving..." : "Save Product"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Customer / Supplier Modal */}
      {(modal === "customer" || modal === "supplier") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">
                Add New {modal === "customer" ? "Customer" : "Supplier"}
              </h3>
              <button type="button" onClick={() => setModal(null)}>
                <X className="h-4 w-4 text-[#6b6359]" />
              </button>
            </div>
            {error && (
              <div className="mt-3 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}
            <form
              onSubmit={(e) =>
                handleSubmit(e, modal === "customer" ? createCustomer : createSupplier)
              }
              className="mt-4 space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Code *</label>
                  <input
                    name="code"
                    required
                    placeholder={modal === "customer" ? "CUST-104" : "SUP-203"}
                    className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">City</label>
                  <input name="city" placeholder="Pune" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Company / Party Name *</label>
                <input name="name" required className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Email</label>
                  <input name="email" type="email" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Phone</label>
                  <input name="phone" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">GSTIN</label>
                <input name="gstin" placeholder="27XXXXX1234X1Z5" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
              </div>
              <button type="submit" disabled={loading} className="w-full rounded-lg bg-[#141413] py-2.5 text-sm font-medium text-white">
                {loading ? "Saving..." : "Save Record"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
