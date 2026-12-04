"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireActionSession } from "@/lib/session";

export async function createPurchaseOrder(input: {
  supplierId: string;
  notes?: string;
  items: { productId: string; quantity: number }[];
}) {
  const session = await requireActionSession(false);

  if (!input.supplierId || input.items.length === 0) {
    return { ok: false, error: "Select a supplier and at least one item." };
  }

  const productIds = input.items.map((i) => i.productId);
  const dbProducts = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });
  const costMap = new Map(dbProducts.map((p) => [p.id, p.costPrice]));

  const lineItems = input.items.map((i) => {
    const unitCost = costMap.get(i.productId) ?? 0;
    return {
      productId: i.productId,
      quantity: i.quantity,
      unitCost,
      lineTotal: Math.round(unitCost * i.quantity * 100) / 100,
    };
  });

  const totalAmount = lineItems.reduce((sum, i) => sum + i.lineTotal, 0);
  const count = await prisma.purchaseOrder.count();
  const poNumber = `PO-2026-${String(count + 1).padStart(3, "0")}`;

  await prisma.purchaseOrder.create({
    data: {
      poNumber,
      supplierId: input.supplierId,
      createdById: session.user.id,
      status: "ORDERED",
      totalAmount,
      notes: input.notes || null,
      items: { create: lineItems },
    },
  });

  revalidatePath("/dashboard/purchases");
  return { ok: true };
}

export async function receivePurchaseOrder(poId: string) {
  const session = await requireActionSession(false);

  try {
    await prisma.$transaction(async (tx) => {
      const po = await tx.purchaseOrder.findUnique({
        where: { id: poId },
        include: { items: true },
      });
      if (!po) throw new Error("Purchase order not found.");
      if (po.status === "RECEIVED") {
        throw new Error("Purchase order already received.");
      }

      for (const item of po.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });
        if (!product) continue;

        const nextBalance = product.currentStock + item.quantity;
        await tx.product.update({
          where: { id: product.id },
          data: { currentStock: nextBalance },
        });

        await tx.stockMovement.create({
          data: {
            productId: product.id,
            changeQty: item.quantity,
            balanceAfter: nextBalance,
            reason: "PURCHASE",
            reference: po.poNumber,
            notes: `Goods received against ${po.poNumber}`,
            createdById: session.user.id,
          },
        });
      }

      await tx.purchaseOrder.update({
        where: { id: po.id },
        data: { status: "RECEIVED", receivedAt: new Date() },
      });
    });
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to receive order.",
    };
  }

  revalidatePath("/dashboard/purchases");
  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard/masters");
  revalidatePath("/dashboard/manufacturing");
  revalidatePath("/dashboard/reports");
  revalidatePath("/dashboard");
  return { ok: true };
}
