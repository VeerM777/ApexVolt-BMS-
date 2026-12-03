"use client";

import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { respondToQuotation } from "./actions";

export function QuoteApprovalButtons({
  quotationId,
  status,
}: {
  quotationId: string;
  status: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAction(decision: "APPROVED" | "REJECTED") {
    setLoading(true);
    setError(null);
    const res = await respondToQuotation(quotationId, decision);
    setLoading(false);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  }

  if (status === "APPROVED" || status === "CONVERTED") {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3 text-sm text-emerald-900">
        <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
        <div>
          <strong>Quotation Approved.</strong> Thank you! Our sales team can now
          process your Sales Order and Dispatch.
        </div>
      </div>
    );
  }

  if (status === "REJECTED") {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 flex items-center gap-3 text-sm text-rose-900">
        <XCircle className="h-5 w-5 text-rose-700 shrink-0" />
        <div>
          <strong>Quotation Declined.</strong> Please contact our sales desk if
          you would like a revised quote.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={loading}
          onClick={() => handleAction("APPROVED")}
          className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-5 py-3 text-sm font-medium text-white hover:bg-[#292524] disabled:opacity-60"
        >
          <CheckCircle2 className="h-4 w-4" />
          {loading ? "Submitting..." : "Approve Quotation"}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => handleAction("REJECTED")}
          className="inline-flex items-center gap-2 rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-5 py-3 text-sm font-medium text-[#4a443d] hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 disabled:opacity-60"
        >
          <XCircle className="h-4 w-4" />
          Decline
        </button>
      </div>
    </div>
  );
}
