import { notFound } from "next/navigation";
import Link from "next/link";
import { FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";
import { QuoteApprovalButtons } from "./quote-approval-buttons";
import { RefreshButton } from "@/components/refresh-button";

export const dynamic = "force-dynamic";

export default async function PublicQuotationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const quote = await prisma.quotation.findUnique({
    where: { id },
    include: {
      customer: true,
      items: {
        include: {
          product: { select: { name: true, sku: true, unit: true } },
        },
      },
    },
  });

  if (!quote) {
    notFound();
  }

  const gst = Math.round(quote.totalAmount * 0.18 * 100) / 100;
  const grandTotal = Math.round((quote.totalAmount + gst) * 100) / 100;

  return (
    <div className="min-h-screen bg-[#faf8f4] px-4 py-12 text-[#181613]">
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#e7e0d6] bg-white p-6 sm:p-10 shadow-sm space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#e7e0d6] pb-6">
          <div>
            <Link href="/" className="text-xl font-bold tracking-tight">
              ApexVolt <span className="text-[#9a6e24]">Systems</span>
            </Link>
            <p className="text-xs text-[#6b6359] mt-0.5">
              Industrial Control &amp; Switchgear • Plot 18, Pune
            </p>
          </div>

          <div className="sm:text-right flex flex-col sm:items-end gap-1.5">
            <div className="flex items-center gap-2">
              <RefreshButton />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3 py-1 text-xs font-medium text-[#9a6e24]">
                <FileText className="h-3.5 w-3.5" />
                Customer Quotation
              </span>
            </div>
            <div className="font-mono text-base font-bold">
              {quote.quoteNumber}
            </div>
            <div className="text-xs text-[#6b6359]">
              Issued: {formatDate(quote.createdAt)} • Valid Until:{" "}
              {formatDate(quote.validUntil)}
            </div>
          </div>
        </div>

        {/* Customer Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl border border-[#e7e0d6] bg-[#faf8f4] p-4">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8a7c68]">
              Prepared For
            </div>
            <div className="mt-1 text-sm font-bold">{quote.customer.name}</div>
            {quote.customer.address && (
              <div className="text-[#6b6359]">
                {quote.customer.address}
                {quote.customer.city ? `, ${quote.customer.city}` : ""}
              </div>
            )}
            {quote.customer.gstin && (
              <div className="mt-1 font-mono text-[#6b6359]">
                GSTIN: {quote.customer.gstin}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#e7e0d6] bg-[#faf8f4] p-4 flex flex-col justify-between">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8a7c68]">
              Quotation Status
            </div>
            <div className="mt-1">
              <span className="inline-block rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3 py-1 text-xs font-bold text-[#9a6e24]">
                {quote.status}
              </span>
            </div>
            {quote.approvedAt && (
              <div className="mt-1 text-[11px] text-emerald-700">
                Approved on {formatDate(quote.approvedAt)}
              </div>
            )}
          </div>
        </div>

        {/* Line Items */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
                <th className="py-2.5 pr-4">Product</th>
                <th className="py-2.5 pr-4 text-right">Qty</th>
                <th className="py-2.5 pr-4 text-right">Unit Price</th>
                <th className="py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe2]">
              {quote.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 pr-4">
                    <div className="font-semibold">{item.product.name}</div>
                    <div className="font-mono text-[11px] text-[#6b6359]">
                      {item.product.sku}
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-right">
                    {item.quantity} {item.product.unit}
                  </td>
                  <td className="py-3 pr-4 text-right">
                    {formatCurrency(item.unitPrice)}
                  </td>
                  <td className="py-3 text-right font-semibold">
                    {formatCurrency(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end border-t border-[#e7e0d6] pt-4">
          <div className="w-64 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#6b6359]">Subtotal</span>
              <span>{formatCurrency(quote.totalAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6b6359]">Estimated GST (18%)</span>
              <span>{formatCurrency(gst)}</span>
            </div>
            <div className="flex justify-between border-t border-[#e7e0d6] pt-2 text-base font-bold">
              <span>Grand Total</span>
              <span>{formatCurrency(grandTotal)}</span>
            </div>
          </div>
        </div>

        {quote.notes && (
          <div className="rounded-xl border border-[#e7e0d6] bg-[#faf8f4] p-3.5 text-xs text-[#6b6359]">
            <strong className="text-[#181613]">Notes:</strong> {quote.notes}
          </div>
        )}

        {/* Buyer Approval Buttons */}
        <div className="border-t border-[#e7e0d6] pt-6">
          <h2 className="text-sm font-semibold mb-3">Buyer Confirmation</h2>
          <QuoteApprovalButtons quotationId={quote.id} status={quote.status} />
        </div>
      </div>
    </div>
  );
}
