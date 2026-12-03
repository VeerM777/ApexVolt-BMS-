"use client";

import { useState } from "react";
import { Mail, Plus, Wrench, X } from "lucide-react";
import {
  createServiceTicket,
  updateEnquiryStatus,
  updateTicketStatus,
} from "./actions";
import { formatCurrency, formatDate } from "@/lib/format";

interface TicketRow {
  id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  priority: string;
  status: string;
  serviceCharge: number;
  createdAt: Date | string;
  customer: { name: string };
  product: { name: string } | null;
  assignedTo: { name: string } | null;
}

interface EnquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string | null;
  message: string;
  status: string;
  createdAt: Date | string;
}

export function ServicesClient({
  tickets,
  enquiries,
  customers,
  products,
  staffUsers,
}: {
  tickets: TicketRow[];
  enquiries: EnquiryRow[];
  customers: { id: string; name: string }[];
  products: { id: string; name: string }[];
  staffUsers: { id: string; name: string }[];
}) {
  const [tab, setTab] = useState<"tickets" | "enquiries">("tickets");
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await createServiceTicket(new FormData(e.currentTarget));
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Failed to create ticket.");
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
              <Wrench className="h-3.5 w-3.5" />
              Field Service &amp; Public Lead Desk
            </span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight">
              Service Tickets &amp; Website Enquiries
            </h1>
            <p className="mt-1 text-sm text-[#6b6359]">
              Track customer maintenance job cards and follow up on leads submitted via the public website.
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
            <Plus className="h-4 w-4" /> Log Service Ticket
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9a6e24]">
            Open Service Jobs
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#9a6e24]">
            {tickets.filter((t) => t.status !== "COMPLETED").length} Active
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Completed Jobs
          </div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700">
            {tickets.filter((t) => t.status === "COMPLETED").length} Resolved
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">
            New Website Leads
          </div>
          <div className="mt-1.5 text-2xl font-bold text-rose-700">
            {enquiries.filter((e) => e.status === "NEW").length} Unread
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#e7e0d6]">
        <button
          type="button"
          onClick={() => setTab("tickets")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 ${
            tab === "tickets"
              ? "border-[#9a6e24] text-[#181613] bg-white rounded-t-lg"
              : "border-transparent text-[#6b6359]"
          }`}
        >
          <Wrench className="h-3.5 w-3.5" />
          Service Tickets ({tickets.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("enquiries")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 ${
            tab === "enquiries"
              ? "border-[#9a6e24] text-[#181613] bg-white rounded-t-lg"
              : "border-transparent text-[#6b6359]"
          }`}
        >
          <Mail className="h-3.5 w-3.5" />
          Website Enquiries ({enquiries.length})
        </button>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-5 shadow-sm overflow-x-auto">
        {tab === "tickets" ? (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">Ticket</th>
                <th className="py-2.5 pr-4">Customer / Product</th>
                <th className="py-2.5 pr-4">Issue</th>
                <th className="py-2.5 pr-4">Assigned</th>
                <th className="py-2.5 pr-4 text-right">Fee</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {tickets.map((t) => (
                <tr key={t.id}>
                  <td className="py-3 pr-4 font-mono font-semibold">
                    {t.ticketNumber}
                    <div className="text-[10px] text-[#9a6e24]">{t.priority}</div>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="font-semibold">{t.customer.name}</div>
                    <div className="text-[11px] text-[#6b6359]">
                      {t.product?.name || "General Support"}
                    </div>
                  </td>
                  <td className="py-3 pr-4 max-w-xs">
                    <div className="font-medium">{t.subject}</div>
                    <div className="text-[11px] text-[#6b6359] line-clamp-1">
                      {t.description}
                    </div>
                  </td>
                  <td className="py-3 pr-4">{t.assignedTo?.name || "Unassigned"}</td>
                  <td className="py-3 pr-4 text-right font-medium">
                    {formatCurrency(t.serviceCharge)}
                  </td>
                  <td className="py-3 text-right">
                    <select
                      value={t.status}
                      onChange={(e) =>
                        updateTicketStatus(
                          t.id,
                          e.target.value as "OPEN" | "IN_PROGRESS" | "COMPLETED"
                        )
                      }
                      className="rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-2 py-1 text-[11px] font-medium"
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Contact</th>
                <th className="py-2.5 pr-4">Message</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {enquiries.map((enq) => (
                <tr key={enq.id}>
                  <td className="py-3 pr-4 text-[#6b6359]">
                    {formatDate(enq.createdAt)}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="font-semibold">
                      {enq.name} {enq.company ? `(${enq.company})` : ""}
                    </div>
                    <div className="text-[11px] text-[#6b6359]">
                      {enq.email} • {enq.phone}
                    </div>
                  </td>
                  <td className="py-3 pr-4 max-w-md text-[#4a443d]">
                    {enq.message}
                  </td>
                  <td className="py-3 text-right">
                    <select
                      value={enq.status}
                      onChange={(e) =>
                        updateEnquiryStatus(
                          enq.id,
                          e.target.value as "NEW" | "CONTACTED" | "CLOSED"
                        )
                      }
                      className="rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-2 py-1 text-[11px] font-medium"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Ticket Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Log Service Ticket</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#6b6359]" />
              </button>
            </div>
            {error && (
              <div className="mt-3 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Customer *</label>
                <select name="customerId" required className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm">
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Product</label>
                  <select name="productId" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm">
                    <option value="">General</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Assign To</label>
                  <select name="assignedToId" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm">
                    <option value="">Unassigned</option>
                    {staffUsers.map((u) => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Subject *</label>
                <input name="subject" required placeholder="e.g. Relay fault inspection" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description *</label>
                <textarea name="description" rows={2} required className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Priority</label>
                  <select name="priority" defaultValue="MEDIUM" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm">
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Service Charge (₹)</label>
                  <input name="serviceCharge" type="number" defaultValue="1500" className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm" />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full rounded-lg bg-[#141413] py-2.5 text-sm font-medium text-white">
                {loading ? "Saving..." : "Create Ticket"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
