"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function respondToQuotation(
  quotationId: string,
  decision: "APPROVED" | "REJECTED"
) {
  const quote = await prisma.quotation.findUnique({
    where: { id: quotationId },
  });

  if (!quote) {
    return { ok: false, error: "Quotation not found." };
  }

  if (quote.status === "CONVERTED") {
    return { ok: false, error: "This quotation has already been converted to an order." };
  }

  await prisma.quotation.update({
    where: { id: quotationId },
    data: {
      status: decision,
      approvedAt: decision === "APPROVED" ? new Date() : null,
    },
  });

  revalidatePath(`/quote/${quotationId}`);
  revalidatePath("/dashboard/sales");
  return { ok: true };
}
