"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireActionSession } from "@/lib/session";

const bomSchema = z.object({
  finishedGoodId: z.string().min(1),
  rawMaterialId: z.string().min(1),
  quantityPerUnit: z.coerce.number().positive(),
});

export async function upsertBomComponent(formData: FormData) {
  await requireActionSession(false);

  const parsed = bomSchema.safeParse({
    finishedGoodId: formData.get("finishedGoodId"),
    rawMaterialId: formData.get("rawMaterialId"),
    quantityPerUnit: formData.get("quantityPerUnit"),
  });

  if (!parsed.success) {
    return { ok: false, error: "Select valid finished good, raw material, and quantity." };
  }

  if (parsed.data.finishedGoodId === parsed.data.rawMaterialId) {
    return { ok: false, error: "Finished good and raw material must be different." };
  }

  await prisma.bomItem.upsert({
    where: {
      finishedGoodId_rawMaterialId: {
        finishedGoodId: parsed.data.finishedGoodId,
        rawMaterialId: parsed.data.rawMaterialId,
      },
    },
    update: { quantityPerUnit: parsed.data.quantityPerUnit },
    create: parsed.data,
  });

  revalidatePath("/dashboard/manufacturing");
  return { ok: true };
}

export async function removeBomComponent(bomItemId: string) {
  await requireActionSession(false);
  await prisma.bomItem.delete({ where: { id: bomItemId } });
  revalidatePath("/dashboard/manufacturing");
  return { ok: true };
}

const prodSchema = z.object({
  finishedGoodId: z.string().min(1),
  targetQty: z.coerce.number().positive(),
  notes: z.string().optional(),
});

export async function createProductionOrder(formData: FormData) {
  await requireActionSession(false);

  const parsed = prodSchema.safeParse({
    finishedGoodId: formData.get("finishedGoodId"),
    targetQty: formData.get("targetQty"),
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { ok: false, error: "Provide a valid finished good and quantity." };
  }

  const bomCount = await prisma.bomItem.count({
    where: { finishedGoodId: parsed.data.finishedGoodId },
  });
  if (bomCount === 0) {
    return {
      ok: false,
      error: "Please define a BOM recipe for this product before scheduling production.",
    };
  }

  const count = await prisma.productionOrder.count();
  const orderNumber = `PROD-2026-${String(count + 1).padStart(3, "0")}`;

  await prisma.productionOrder.create({
    data: {
      orderNumber,
      finishedGoodId: parsed.data.finishedGoodId,
      targetQty: parsed.data.targetQty,
      status: "PLANNED",
      notes: parsed.data.notes || null,
    },
  });

  revalidatePath("/dashboard/manufacturing");
  return { ok: true };
}

export async function completeProductionOrder(productionOrderId: string) {
  const session = await requireActionSession(false);

  try {
    await prisma.$transaction(async (tx) => {
      const order = await tx.productionOrder.findUnique({
        where: { id: productionOrderId },
        include: { finishedGood: true },
      });
      if (!order) throw new Error("Production order not found.");
      if (order.status === "COMPLETED") {
        throw new Error("Production order already completed.");
      }

      const bomItems = await tx.bomItem.findMany({
        where: { finishedGoodId: order.finishedGoodId },
        include: { rawMaterial: true },
      });

      if (bomItems.length === 0) {
        throw new Error("No BOM recipe found for this finished good.");
      }

      // 1. Validate & deduct raw materials atomically
      for (const comp of bomItems) {
        const requiredQty = comp.quantityPerUnit * order.targetQty;
        const raw = await tx.product.findUnique({
          where: { id: comp.rawMaterialId },
        });
        if (!raw) throw new Error("Raw material missing.");
        if (raw.currentStock < requiredQty) {
          throw new Error(
            `Insufficient ${raw.name}: need ${requiredQty} ${raw.unit}, have ${raw.currentStock} ${raw.unit}.`
          );
        }

        const nextRawBalance = raw.currentStock - requiredQty;
        await tx.product.update({
          where: { id: raw.id },
          data: { currentStock: nextRawBalance },
        });

        await tx.stockMovement.create({
          data: {
            productId: raw.id,
            changeQty: -requiredQty,
            balanceAfter: nextRawBalance,
            reason: "PRODUCTION_OUT",
            reference: order.orderNumber,
            notes: `Consumed for ${order.targetQty}x ${order.finishedGood.name}`,
            createdById: session.user.id,
          },
        });
      }

      // 2. Credit finished goods stock
      const fg = await tx.product.findUnique({
        where: { id: order.finishedGoodId },
      });
      if (!fg) throw new Error("Finished good missing.");

      const nextFgBalance = fg.currentStock + order.targetQty;
      await tx.product.update({
        where: { id: fg.id },
        data: { currentStock: nextFgBalance },
      });

      await tx.stockMovement.create({
        data: {
          productId: fg.id,
          changeQty: order.targetQty,
          balanceAfter: nextFgBalance,
          reason: "PRODUCTION_IN",
          reference: order.orderNumber,
          notes: `Manufactured output (${order.orderNumber})`,
          createdById: session.user.id,
        },
      });

      await tx.productionOrder.update({
        where: { id: order.id },
        data: { status: "COMPLETED", completedAt: new Date() },
      });
    });
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Production execution failed.",
    };
  }

  revalidatePath("/dashboard/manufacturing");
  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard/masters");
  revalidatePath("/dashboard/sales");
  revalidatePath("/dashboard/reports");
  revalidatePath("/dashboard");
  revalidatePath("/products");
  revalidatePath("/contact");
  return { ok: true };
}
