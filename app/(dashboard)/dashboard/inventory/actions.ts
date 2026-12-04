
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireActionSession } from "@/lib/session";

const adjustSchema = z.object({
  productId: z.string().min(1),
  changeQty: z.coerce.number().refine((v) => v !== 0, "Quantity cannot be zero"),
  notes: z.string().min(2, "Reason note is required"),
});

export async function adjustInventoryStock(formData: FormData) {
  const session = await requireActionSession(false);

  const parsed = adjustSchema.safeParse({
    productId: formData.get("productId"),
    changeQty: formData.get("changeQty"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid adjustment." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: parsed.data.productId },
      });
      if (!product) throw new Error("Product not found.");

      const nextBalance = product.currentStock + parsed.data.changeQty;
      if (nextBalance < 0) {
        throw new Error(
          `Insufficient stock. Current balance is ${product.currentStock} ${product.unit}.`
        );
      }

      await tx.product.update({
        where: { id: product.id },
        data: { currentStock: nextBalance },
      });

      await tx.stockMovement.create({
        data: {
          productId: product.id,
          changeQty: parsed.data.changeQty,
          balanceAfter: nextBalance,
          reason: "ADJUSTMENT",
          reference: "MANUAL-ADJ",
          notes: parsed.data.notes,
          createdById: session.user.id,
        },
      });
    });
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Stock adjustment failed.",
    };
  }

  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard/masters");
  revalidatePath("/dashboard/manufacturing");
  revalidatePath("/dashboard/sales");
  revalidatePath("/dashboard/reports");
  revalidatePath("/dashboard");
  revalidatePath("/products");
  revalidatePath("/contact");
  return { ok: true };
}
