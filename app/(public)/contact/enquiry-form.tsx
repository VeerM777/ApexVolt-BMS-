"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { submitEnquiry } from "./actions";

export function EnquiryForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setError(null);

    const formData = new FormData(e.currentTarget);
    const res = await submitEnquiry(formData);

    if (!res.ok) {
      setError(res.error || "Failed to submit enquiry.");
      setStatus("idle");
      return;
    }

    e.currentTarget.reset();
    setStatus("done");
  }

  if (status === "done") {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-700" />
        <h3 className="mt-3 text-lg font-semibold text-emerald-950">
          Enquiry Received
        </h3>
        <p className="mt-1 text-sm text-emerald-800">
          Your message has been saved directly into our BMS portal. Our sales
          team will review it shortly.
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
            name="name"
            required
            placeholder="e.g. Aarav Mehta"
            className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2.5 text-sm focus:border-[#9a6e24] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#4a443d] mb-1">
            Company Name
          </label>
          <input
            name="company"
            placeholder="e.g. Mehta Industries"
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
            name="email"
            type="email"
            required
            placeholder="name@company.com"
            className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2.5 text-sm focus:border-[#9a6e24] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#4a443d] mb-1">
            Phone Number *
          </label>
          <input
            name="phone"
            required
            placeholder="+91 98XXX XXXXX"
            className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2.5 text-sm focus:border-[#9a6e24] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#4a443d] mb-1">
          Requirement Details *
        </label>
        <textarea
          name="message"
          rows={4}
          required
          placeholder="Tell us the product, quantity, or service support you need..."
          className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2.5 text-sm focus:border-[#9a6e24] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#292524] disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {status === "submitting" ? "Submitting..." : "Submit Enquiry"}
      </button>
    </form>
  );
}
