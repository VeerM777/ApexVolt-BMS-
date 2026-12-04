"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendEnquiryConfirmationEmail } from "@/lib/mailer";
import { formatCurrency } from "@/lib/format";

const enquirySchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(8, "Valid phone number is required"),
  company: z.string().optional(),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1, "Please select a product"),
        quantity: z.coerce.number().positive("Quantity must be greater than 0"),
      })
    )
    .min(1, "Please select at least one product"),
});

export async function submitEnquiry(input: {
  name: string;
  email: string;
  phone: string;
  company?: string;
  notes?: string;
  items: { productId: string; quantity: number }[];
}) {
  const parsed = enquirySchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid input.",
    };
  }

  const productIds = parsed.data.items.map((i) => i.productId);
  const dbProducts = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });
  const productMap = new Map(dbProducts.map((p) => [p.id, p]));

  let estimatedTotal = 0;
  const lineSummaries: string[] = [];

  for (const item of parsed.data.items) {
    const prod = productMap.get(item.productId);
    if (!prod) {
      return { ok: false, error: "Selected product was not found." };
    }
    estimatedTotal += prod.sellingPrice * item.quantity;
    const stockTag =
      item.quantity > prod.currentStock
        ? ` [Exceeds ready stock: ${prod.currentStock} ${prod.unit} avail]`
        : "";
    lineSummaries.push(
      `${item.quantity} ${prod.unit} x ${prod.name} (${prod.sku})${stockTag}`
    );
  }

  const structuredMessage = [
    `Products: ${lineSummaries.join(", ")}`,
    `Est. Value: ${formatCurrency(estimatedTotal)}`,
    parsed.data.notes?.trim() ? `Notes: ${parsed.data.notes.trim()}` : null,
  ]
    .filter(Boolean)
    .join(" | ");

  await prisma.enquiry.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      company: parsed.data.company?.trim() || null,
      message: structuredMessage,
      status: "NEW",
    },
  });

  await sendEnquiryConfirmationEmail({
    name: parsed.data.name,
    email: parsed.data.email,
    message: structuredMessage,
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/services");
  return { ok: true };
}
