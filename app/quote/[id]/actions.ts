"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { sendQuoteDecisionAdminEmail } from "@/lib/mailer";

export async function respondToQuotation(
  quotationId: string,
  decision: "APPROVED" | "REJECTED"
) {
  const quote = await prisma.quotation.findUnique({
    where: { id: quotationId },
    include: { customer: { select: { name: true } } },
  });

  if (!quote) {
    return { ok: false, error: "Quotation not found." };
  }

  if (quote.status === "CONVERTED") {
    return {
      ok: false,
      error: "This quotation has already been converted to an order.",
    };
  }

  await prisma.quotation.update({
    where: { id: quotationId },
    data: {
      status: decision,
      approvedAt: decision === "APPROVED" ? new Date() : null,
    },
  });

  await sendQuoteDecisionAdminEmail({
    quoteNumber: quote.quoteNumber,
    customerName: quote.customer.name,
    decision,
    totalAmount: quote.totalAmount,
  });

  revalidatePath(`/quote/${quotationId}`);
  revalidatePath("/dashboard/sales");
  revalidatePath("/dashboard");
  return { ok: true };
}
