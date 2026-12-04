import Link from "next/link";
import { AlertTriangle, CheckCircle2, LayoutDashboard, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [
    salesOrders,
    purchaseOrders,
    products,
    openTickets,
    newEnquiries,
    approvedQuotes,
    recentMovements,
  ] = await Promise.all([
    prisma.salesOrder.findMany({ where: { status: { not: "CANCELLED" } } }),
    prisma.purchaseOrder.findMany({ where: { status: { not: "CANCELLED" } } }),
    prisma.product.findMany({ orderBy: { currentStock: "asc" } }),
    prisma.serviceTicket.count({ where: { status: { not: "COMPLETED" } } }),
    prisma.enquiry.findMany({ where: { status: "NEW" }, orderBy: { createdAt: "desc" }, take: 4 }),
    prisma.quotation.findMany({
      where: { status: "APPROVED" },
      include: { customer: { select: { name: true } } },
      orderBy: { approvedAt: "desc" },
    }),
    prisma.stockMovement.findMany({
      include: { product: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const totalSales = salesOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalPurchases = purchaseOrders.reduce((sum, p) => sum + p.totalAmount, 0);
  const lowStockItems = products.filter((p) => p.currentStock <= p.reorderLevel);

  return (
    <div className="space-y-5">
      {/* Hero Header Card */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3 py-1 text-xs font-medium text-[#9a6e24]">
              <LayoutDashboard className="h-3.5 w-3.5" />
              Operations Command Center
            </span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight">
              Business Overview &amp; Live Activity
            </h1>
            <p className="mt-1 text-sm text-[#6b6359]">
              Real-time snapshot across sales, procurement, inventory thresholds, and enquiries.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/dashboard/sales"
              className="rounded-lg bg-[#141413] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#292524]"
            >
              + New Sales Order
            </Link>
            <Link
              href="/dashboard/manufacturing"
              className="rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-4 py-2.5 text-xs font-medium text-[#181613] hover:bg-[#f3ede3]"
            >
              Production Runs
            </Link>
          </div>
        </div>
      </div>

      {/* 4-Card KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a7c68]">
            Total Sales Volume
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#181613]">
            {formatCurrency(totalSales)}
          </div>
        </div>

        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9a6e24]">
            Procurement Spend
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#9a6e24]">
            {formatCurrency(totalPurchases)}
          </div>
        </div>

        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">
            Low Stock Alerts
          </div>
          <div className="mt-1.5 text-2xl font-bold text-rose-700">
            {lowStockItems.length} Items
          </div>
        </div>

        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Open Tickets &amp; Leads
          </div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700">
            {openTickets + newEnquiries.length} Active
          </div>
        </div>
      </div>

      {/* Customer-Approved Quotations Banner */}
      {approvedQuotes.length > 0 && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-700 mt-0.5 shrink-0" />
              <div>
                <h2 className="text-sm font-bold text-emerald-950">
                  {approvedQuotes.length} Quotation
                  {approvedQuotes.length > 1 ? "s" : ""} Approved by Customer
                </h2>
                <p className="text-xs text-emerald-800 mt-0.5">
                  {approvedQuotes
                    .map(
                      (q) =>
                        `${q.quoteNumber} (${q.customer.name} — ${formatCurrency(q.totalAmount)})`
                    )
                    .join(" • ")}
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/sales"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 shrink-0"
            >
              Convert to Order <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Two-Column Actionable Panels */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Low Stock Panel */}
        <div className="rounded-2xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#e7e0d6] pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              <h2 className="text-sm font-semibold">Low Stock Reorder Alerts</h2>
            </div>
            <Link
              href="/dashboard/purchases"
              className="text-xs font-medium text-[#9a6e24] hover:underline inline-flex items-center gap-1"
            >
              Restock via PO <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {lowStockItems.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#6b6359]">
              All products are above their reorder levels.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#f0ebe2]">
              {lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#181613]">
                      {item.name}
                    </div>
                    <div className="text-[#6b6359] font-mono">{item.sku}</div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 font-semibold text-rose-700">
                      {item.currentStock} {item.unit} left
                    </span>
                    <div className="text-[11px] text-[#6b6359] mt-0.5">
                      Min: {item.reorderLevel} {item.unit}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Website Enquiries Inbox */}
        <div className="rounded-2xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#e7e0d6] pb-3">
            <h2 className="text-sm font-semibold">New Website Enquiries</h2>
            <Link
              href="/dashboard/services"
              className="text-xs font-medium text-[#9a6e24] hover:underline inline-flex items-center gap-1"
            >
              Manage All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {newEnquiries.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#6b6359]">
              No pending website enquiries.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#f0ebe2]">
              {newEnquiries.map((enq) => (
                <div key={enq.id} className="py-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#181613]">
                      {enq.name} {enq.company ? `(${enq.company})` : ""}
                    </span>
                    <span className="text-[#6b6359]">
                      {formatDate(enq.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-[#6b6359] line-clamp-1">
                    {enq.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Stock Movements */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#e7e0d6] pb-3">
          <h2 className="text-sm font-semibold">Recent Inventory Movements</h2>
          <Link
            href="/dashboard/inventory"
            className="text-xs font-medium text-[#9a6e24] hover:underline"
          >
            View Full Ledger
          </Link>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Product</th>
                <th className="py-2.5 pr-4">Reason</th>
                <th className="py-2.5 pr-4">Reference</th>
                <th className="py-2.5 pr-4 text-right">Change</th>
                <th className="py-2.5 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {recentMovements.map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 pr-4 text-[#6b6359]">
                    {formatDate(m.createdAt)}
                  </td>
                  <td className="py-2.5 pr-4 font-medium">{m.product.name}</td>
                  <td className="py-2.5 pr-4">
                    <span className="rounded bg-[#faf8f4] border border-[#e7e0d6] px-2 py-0.5 text-[10px] font-medium">
                      {m.reason}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-[#6b6359]">
                    {m.reference || "-"}
                  </td>
                  <td
                    className={`py-2.5 pr-4 text-right font-semibold ${
                      m.changeQty >= 0 ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {m.changeQty >= 0 ? `+${m.changeQty}` : m.changeQty}{" "}
                    {m.product.unit}
                  </td>
                  <td className="py-2.5 text-right font-medium">
                    {m.balanceAfter} {m.product.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
