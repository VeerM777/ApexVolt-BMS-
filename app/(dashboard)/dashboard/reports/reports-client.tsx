"use client";

import { useState } from "react";
import { BarChart3, Boxes, Download, ShoppingBag, Truck } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";

interface SaleRow {
  orderNumber: string;
  invoiceNumber: string | null;
  customerName: string;
  status: string;
  totalAmount: number;
  createdAt: Date | string;
}

interface PurchaseRow {
  poNumber: string;
  supplierName: string;
  status: string;
  totalAmount: number;
  createdAt: Date | string;
}

interface StockRow {
  sku: string;
  name: string;
  type: string;
  unit: string;
  currentStock: number;
  costPrice: number;
  valuation: number;
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (v: string | number) =>
    `"${String(v).replace(/"/g, '""')}"`;
  const csv = [
    headers.map(escape).join(","),
    ...rows.map((r) => r.map(escape).join(",")),
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ReportsClient({
  sales,
  purchases,
  stocks,
}: {
  sales: SaleRow[];
  purchases: PurchaseRow[];
  stocks: StockRow[];
}) {
  const [tab, setTab] = useState<"sales" | "purchases" | "stock">("sales");

  const totalSales = sales.reduce((s, r) => s + r.totalAmount, 0);
  const totalPurchases = purchases.reduce((s, r) => s + r.totalAmount, 0);
  const totalStockValue = stocks.reduce((s, r) => s + r.valuation, 0);

  function handleExport() {
    if (tab === "sales") {
      downloadCsv(
        "sales-report.csv",
        ["Order", "Invoice", "Customer", "Status", "Total (INR)", "Date"],
        sales.map((s) => [
          s.orderNumber,
          s.invoiceNumber || "-",
          s.customerName,
          s.status,
          s.totalAmount,
          formatDate(s.createdAt),
        ])
      );
    } else if (tab === "purchases") {
      downloadCsv(
        "purchases-report.csv",
        ["PO Number", "Supplier", "Status", "Total (INR)", "Date"],
        purchases.map((p) => [
          p.poNumber,
          p.supplierName,
          p.status,
          p.totalAmount,
          formatDate(p.createdAt),
        ])
      );
    } else {
      downloadCsv(
        "stock-valuation.csv",
        ["SKU", "Product", "Type", "Stock", "Unit", "Cost Price", "Valuation"],
        stocks.map((st) => [
          st.sku,
          st.name,
          st.type,
          st.currentStock,
          st.unit,
          st.costPrice,
          st.valuation,
        ])
      );
    }
  }

  return (
    <div className="space-y-5">
      {/* Hero Card */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3 py-1 text-xs font-medium text-[#9a6e24]">
              <BarChart3 className="h-3.5 w-3.5" />
              Operational Analytics &amp; Exports
            </span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight">
              Reports &amp; Business Summaries
            </h1>
            <p className="mt-1 text-sm text-[#6b6359]">
              Review consolidated sales, procurement, and inventory valuation with 1-click CSV export.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#292524]"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Total Sales Orders
          </div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700">
            {formatCurrency(totalSales)}
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9a6e24]">
            Total Purchases
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#9a6e24]">
            {formatCurrency(totalPurchases)}
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a7c68]">
            Current Stock Value
          </div>
          <div className="mt-1.5 text-2xl font-bold">
            {formatCurrency(totalStockValue)}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#e7e0d6]">
        {[
          { id: "sales", label: `Sales Report (${sales.length})`, icon: ShoppingBag },
          { id: "purchases", label: `Purchase Report (${purchases.length})`, icon: Truck },
          { id: "stock", label: `Stock Valuation (${stocks.length})`, icon: Boxes },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 ${
                active
                  ? "border-[#9a6e24] text-[#181613] bg-white rounded-t-lg"
                  : "border-transparent text-[#6b6359]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Report Table */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-5 shadow-sm overflow-x-auto">
        {tab === "sales" && (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">Order #</th>
                <th className="py-2.5 pr-4">Invoice #</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {sales.map((s) => (
                <tr key={s.orderNumber}>
                  <td className="py-3 pr-4 font-mono font-semibold">{s.orderNumber}</td>
                  <td className="py-3 pr-4 font-mono">{s.invoiceNumber || "-"}</td>
                  <td className="py-3 pr-4 font-medium">{s.customerName}</td>
                  <td className="py-3 pr-4 text-[#6b6359]">{formatDate(s.createdAt)}</td>
                  <td className="py-3 pr-4">{s.status}</td>
                  <td className="py-3 text-right font-semibold">
                    {formatCurrency(s.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === "purchases" && (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">PO #</th>
                <th className="py-2.5 pr-4">Supplier</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {purchases.map((p) => (
                <tr key={p.poNumber}>
                  <td className="py-3 pr-4 font-mono font-semibold">{p.poNumber}</td>
                  <td className="py-3 pr-4 font-medium">{p.supplierName}</td>
                  <td className="py-3 pr-4 text-[#6b6359]">{formatDate(p.createdAt)}</td>
                  <td className="py-3 pr-4">{p.status}</td>
                  <td className="py-3 text-right font-semibold">
                    {formatCurrency(p.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === "stock" && (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">SKU</th>
                <th className="py-2.5 pr-4">Product</th>
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4 text-right">Qty</th>
                <th className="py-2.5 pr-4 text-right">Unit Cost</th>
                <th className="py-2.5 text-right">Valuation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {stocks.map((st) => (
                <tr key={st.sku}>
                  <td className="py-3 pr-4 font-mono text-[#6b6359]">{st.sku}</td>
                  <td className="py-3 pr-4 font-semibold">{st.name}</td>
                  <td className="py-3 pr-4 text-[#6b6359]">{st.type}</td>
                  <td className="py-3 pr-4 text-right">
                    {st.currentStock} {st.unit}
                  </td>
                  <td className="py-3 pr-4 text-right">{formatCurrency(st.costPrice)}</td>
                  <td className="py-3 text-right font-semibold">
                    {formatCurrency(st.valuation)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
