"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  FileText,
  Mail,
  Plus,
  Printer,
  ShoppingCart,
  TrendingUp,
  X,
} from "lucide-react";
import {
  convertQuotationToOrder,
  createQuotation,
  dispatchAndInvoiceOrder,
  resendQuotationEmail,
} from "./actions";
import { formatCurrency, formatDate } from "@/lib/format";

interface QuoteRow {
  id: string;
  quoteNumber: string;
  status: string;
  totalAmount: number;
  validUntil: Date | string;
  approvedAt: Date | string | null;
  createdAt: Date | string;
  customer: { name: string; email: string | null };
  items: { id: string; quantity: number; unitPrice: number; lineTotal: number; product: { name: string; sku: string; unit: string } }[];
}

interface OrderRow {
  id: string;
  orderNumber: string;
  invoiceNumber: string | null;
  status: string;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  createdAt: Date | string;
  dispatchedAt: Date | string | null;
  customer: { name: string; gstin: string | null; city: string | null; address: string | null };
  items: { id: string; quantity: number; unitPrice: number; lineTotal: number; product: { name: string; sku: string; unit: string } }[];
}

export function SalesClient({
  quotations,
  orders,
  customers,
  products,
}: {
  quotations: QuoteRow[];
  orders: OrderRow[];
  customers: { id: string; name: string }[];
  products: { id: string; name: string; sku: string; sellingPrice: number; currentStock: number; unit: string }[];
}) {
  const [tab, setTab] = useState<"orders" | "quotes">("orders");
  const [modalOpen, setModalOpen] = useState(false);
  const [printOrder, setPrintOrder] = useState<OrderRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const [customerId, setCustomerId] = useState(customers[0]?.id || "");
  const [validDays, setValidDays] = useState("14");
  const [notes, setNotes] = useState("");
  const [lines, setLines] = useState<{ productId: string; quantity: string }[]>([
    { productId: products[0]?.id || "", quantity: "1" },
  ]);

  const approvedQuotesCount = quotations.filter(
    (q) => q.status === "APPROVED"
  ).length;
  const totalRevenue = orders
    .filter((o) => o.status === "DISPATCHED")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  async function handleCreateQuote(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
    const res = await createQuotation({
      customerId,
      validDays: Math.max(1, Number(validDays) || 14),
      notes,
      items: lines
        .map((l) => ({ productId: l.productId, quantity: Number(l.quantity) || 0 }))
        .filter((l) => l.productId && l.quantity > 0),
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Failed to create quotation.");
      return;
    }
    setNotice(
      res.emailSent
        ? `Quotation created & emailed to ${res.emailTarget}.`
        : `Quotation created (${res.emailReason || "configure SMTP in .env to email buyers"}).`
    );
    setLines([{ productId: products[0]?.id || "", quantity: "1" }]);
    setNotes("");
    setModalOpen(false);
    setTab("quotes");
  }

  async function handleResendEmail(quoteId: string) {
    setBusyKey(`email-${quoteId}`);
    setError(null);
    setNotice(null);
    const res = await resendQuotationEmail(quoteId);
    setBusyKey(null);
    if (!res.ok) {
      setError(res.error || "Failed to send email.");
      return;
    }
    setNotice(`Quotation email sent to ${res.emailTarget}.`);
  }

  async function handleConvert(quoteId: string) {
    setBusyKey(`convert-${quoteId}`);
    setError(null);
    setNotice(null);
    const res = await convertQuotationToOrder(quoteId);
    setBusyKey(null);
    if (!res.ok && res.error) {
      setError(res.error);
      return;
    }
    setTab("orders");
  }

  async function handleDispatch(orderId: string) {
    setBusyKey(`dispatch-${orderId}`);
    setError(null);
    setNotice(null);
    const res = await dispatchAndInvoiceOrder(orderId);
    setBusyKey(null);
    if (!res.ok && res.error) {
      setError(res.error);
      return;
    }
    if (res.emailSent) {
      setNotice(`Order dispatched & invoice notification sent to ${res.emailTarget}.`);
    }
  }

  return (
    <div className="space-y-5">
      {/* Hero Card */}
      <div className="no-print rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3 py-1 text-xs font-medium text-[#9a6e24]">
              <TrendingUp className="h-3.5 w-3.5" />
              Order-to-Cash &amp; Invoicing
            </span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight">
              Sales Quotations, Orders &amp; Invoices
            </h1>
            <p className="mt-1 text-sm text-[#6b6359]">
              Convert customer quotations into sales orders, deduct stock on dispatch, and print GST invoices.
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
            <Plus className="h-4 w-4" /> New Quotation
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="no-print grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a7c68]">
            Approved (Ready) / Open
          </div>
          <div className="mt-1.5 text-2xl font-bold">
            <span className="text-emerald-700">{approvedQuotesCount}</span>{" "}
            <span className="text-base font-medium text-[#6b6359]">
              / {quotations.filter((q) => q.status !== "CONVERTED").length} Quotes
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9a6e24]">
            Pending Dispatch
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#9a6e24]">
            {orders.filter((o) => o.status === "CONFIRMED").length} Orders
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Dispatched &amp; Invoiced
          </div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700">
            {orders.filter((o) => o.status === "DISPATCHED").length} Invoices
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a7c68]">
            Invoiced Revenue
          </div>
          <div className="mt-1.5 text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
        </div>
      </div>

      {error && (
        <div className="no-print rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="no-print rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="no-print flex gap-2 border-b border-[#e7e0d6]">
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 ${
            tab === "orders"
              ? "border-[#9a6e24] text-[#181613] bg-white rounded-t-lg"
              : "border-transparent text-[#6b6359]"
          }`}
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          Sales Orders &amp; Invoices ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("quotes")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 ${
            tab === "quotes"
              ? "border-[#9a6e24] text-[#181613] bg-white rounded-t-lg"
              : "border-transparent text-[#6b6359]"
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          Quotations ({quotations.length})
        </button>
      </div>

      {/* Table */}
      <div className="no-print rounded-2xl border border-[#e7e0d6] bg-white p-5 shadow-sm overflow-x-auto">
        {tab === "orders" ? (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">Order / Invoice</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Items</th>
                <th className="py-2.5 pr-4 text-right">Total (incl. 18% GST)</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 pr-4">
                    <div className="font-mono font-semibold">{o.orderNumber}</div>
                    {o.invoiceNumber && (
                      <div className="text-[11px] font-mono text-emerald-700">
                        {o.invoiceNumber}
                      </div>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-medium">{o.customer.name}</td>
                  <td className="py-3 pr-4 text-[#6b6359]">
                    {o.items.map((i) => `${i.quantity}x ${i.product.name}`).join(", ")}
                  </td>
                  <td className="py-3 pr-4 text-right font-semibold">
                    {formatCurrency(o.totalAmount)}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                        o.status === "DISPATCHED"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-[#fbf4e4] text-[#9a6e24] border-[#edd8ad]"
                      }`}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2">
                    {o.status === "CONFIRMED" ? (
                      <button
                        type="button"
                        disabled={busyKey === `dispatch-${o.id}`}
                        onClick={() => handleDispatch(o.id)}
                        className="rounded-lg bg-[#141413] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#292524] disabled:opacity-60"
                      >
                        {busyKey === `dispatch-${o.id}`
                          ? "Dispatching..."
                          : "Dispatch & Invoice"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPrintOrder(o)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-1.5 text-[11px] font-medium text-[#181613] hover:bg-[#f3ede3]"
                      >
                        <Printer className="h-3 w-3" /> Print Invoice
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">Quote #</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Items</th>
                <th className="py-2.5 pr-4">Valid Until</th>
                <th className="py-2.5 pr-4 text-right">Subtotal</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {quotations.map((q) => (
                <tr key={q.id}>
                  <td className="py-3 pr-4 font-mono font-semibold">
                    {q.quoteNumber}
                  </td>
                  <td className="py-3 pr-4 font-medium">{q.customer.name}</td>
                  <td className="py-3 pr-4 text-[#6b6359]">
                    {q.items.map((i) => `${i.quantity}x ${i.product.name}`).join(", ")}
                  </td>
                  <td className="py-3 pr-4 text-[#6b6359]">
                    {formatDate(q.validUntil)}
                  </td>
                  <td className="py-3 pr-4 text-right font-semibold">
                    {formatCurrency(q.totalAmount)}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                        q.status === "CONVERTED" || q.status === "APPROVED"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : q.status === "REJECTED"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : "bg-[#fbf4e4] text-[#9a6e24] border-[#edd8ad]"
                      }`}
                    >
                      {q.status === "APPROVED"
                        ? "APPROVED BY CUSTOMER"
                        : q.status === "REJECTED"
                        ? "DECLINED BY CUSTOMER"
                        : q.status === "SENT"
                        ? "AWAITING CUSTOMER"
                        : q.status}
                    </span>
                    {q.status === "APPROVED" && q.approvedAt && (
                      <div className="mt-0.5 text-[10px] text-emerald-700">
                        Approved {formatDate(q.approvedAt)}
                      </div>
                    )}
                  </td>
                  <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                    {q.status !== "CONVERTED" && (
                      <>
                        <button
                          type="button"
                          disabled={busyKey === `email-${q.id}`}
                          onClick={() => handleResendEmail(q.id)}
                          title="Send approval email to buyer"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-2.5 py-1.5 text-[11px] font-medium text-[#181613] hover:bg-[#f3ede3] disabled:opacity-60"
                        >
                          <Mail className="h-3 w-3" />{" "}
                          {busyKey === `email-${q.id}` ? "Sending..." : "Email"}
                        </button>
                        <Link
                          href={`/quote/${q.id}`}
                          target="_blank"
                          title="Open buyer approval page"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-2.5 py-1.5 text-[11px] font-medium text-[#181613] hover:bg-[#f3ede3]"
                        >
                          <ExternalLink className="h-3 w-3" /> Quote Link
                        </Link>
                        {q.status === "APPROVED" ? (
                          <button
                            type="button"
                            disabled={busyKey === `convert-${q.id}`}
                            onClick={() => handleConvert(q.id)}
                            className="rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
                          >
                            {busyKey === `convert-${q.id}`
                              ? "Converting..."
                              : "Convert to Order"}
                          </button>
                        ) : q.status === "REJECTED" ? (
                          <span className="inline-block rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[10px] font-medium text-rose-700">
                            Declined
                          </span>
                        ) : (
                          <span
                            title="Customer must approve via quote link before converting to Sales Order"
                            className="inline-block rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-2.5 py-1.5 text-[10px] font-medium text-[#8a7c68]"
                          >
                            Waiting Approval
                          </span>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Quotation Modal */}
      {modalOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Create Customer Quotation</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#6b6359]" />
              </button>
            </div>
            <form onSubmit={handleCreateQuote} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Customer</label>
                  <select
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="min-w-0 w-full truncate rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Validity (Days)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={validDays}
                    onChange={(e) => setValidDays(e.target.value)}
                    className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium">Line Items</label>
                  <button
                    type="button"
                    onClick={() =>
                      setLines((prev) => [
                        ...prev,
                        { productId: products[0]?.id || "", quantity: "1" },
                      ])
                    }
                    className="text-xs font-medium text-[#9a6e24]"
                  >
                    + Add Line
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
                            {p.name} ({formatCurrency(p.sellingPrice)} | Stock: {p.currentStock})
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
                  placeholder="Delivery terms or special remarks"
                  className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#141413] py-2.5 text-sm font-medium text-white"
              >
                {loading ? "Saving..." : "Create Quotation"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Printable Invoice Modal */}
      {printOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 print:static print:bg-white print:p-0">
          <div className="w-full max-w-2xl rounded-2xl border border-[#e7e0d6] bg-white p-8 shadow-xl print:border-none print:shadow-none">
            <div className="no-print flex justify-end gap-2 mb-4">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3.5 py-2 text-xs font-medium text-white"
              >
                <Printer className="h-3.5 w-3.5" /> Print / Save PDF
              </button>
              <button
                type="button"
                onClick={() => setPrintOrder(null)}
                className="rounded-lg border border-[#e7e0d6] px-3 py-2 text-xs"
              >
                Close
              </button>
            </div>

            <div className="flex justify-between border-b border-[#e7e0d6] pb-4">
              <div>
                <div className="text-xl font-bold">
                  ApexVolt <span className="text-[#9a6e24]">Systems</span>
                </div>
                <p className="text-xs text-[#6b6359]">
                  Industrial Automation Park, Pune 411026
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold uppercase tracking-wider">
                  Tax Invoice
                </div>
                <div className="text-xs font-mono">
                  {printOrder.invoiceNumber || printOrder.orderNumber}
                </div>
                <div className="text-xs text-[#6b6359]">
                  Date: {formatDate(printOrder.dispatchedAt || printOrder.createdAt)}
                </div>
              </div>
            </div>

            <div className="mt-4 text-xs">
              <div className="text-[#6b6359] uppercase text-[10px] font-semibold">
                Billed To
              </div>
              <div className="font-bold text-sm">{printOrder.customer.name}</div>
              <div>{printOrder.customer.address || printOrder.customer.city || ""}</div>
              {printOrder.customer.gstin && (
                <div className="font-mono">GSTIN: {printOrder.customer.gstin}</div>
              )}
            </div>

            <table className="mt-6 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#e7e0d6] text-[11px] uppercase text-[#6b6359]">
                  <th className="py-2">Item</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Rate</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ebe2]">
                {printOrder.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 font-medium">
                      {item.product.name} ({item.product.sku})
                    </td>
                    <td className="py-2.5 text-right">
                      {item.quantity} {item.product.unit}
                    </td>
                    <td className="py-2.5 text-right">
                      {formatCurrency(item.unitPrice)}
                    </td>
                    <td className="py-2.5 text-right font-medium">
                      {formatCurrency(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-6 flex justify-end">
              <div className="w-64 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#6b6359]">Subtotal</span>
                  <span>{formatCurrency(printOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6b6359]">GST (18%)</span>
                  <span>{formatCurrency(printOrder.taxAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-[#e7e0d6] pt-1.5 text-sm font-bold">
                  <span>Grand Total</span>
                  <span>{formatCurrency(printOrder.totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
