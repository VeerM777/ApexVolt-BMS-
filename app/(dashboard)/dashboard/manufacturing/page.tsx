import { prisma } from "@/lib/prisma";
import { ManufacturingClient } from "./manufacturing-client";

export const dynamic = "force-dynamic";

export default async function ManufacturingPage() {
  const [products, bomItems, productionOrders, consumptionLogs] =
    await Promise.all([
      prisma.product.findMany({
        select: {
          id: true,
          sku: true,
          name: true,
          type: true,
          unit: true,
          currentStock: true,
        },
        orderBy: { name: "asc" },
      }),
      prisma.bomItem.findMany({
        include: {
          finishedGood: { select: { name: true, sku: true, unit: true } },
          rawMaterial: {
            select: { name: true, sku: true, unit: true, currentStock: true },
          },
        },
        orderBy: { finishedGood: { name: "asc" } },
      }),
      prisma.productionOrder.findMany({
        include: {
          finishedGood: { select: { name: true, sku: true, unit: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.stockMovement.findMany({
        where: { reason: { in: ["PRODUCTION_IN", "PRODUCTION_OUT"] } },
        include: { product: { select: { name: true, unit: true } } },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

  return (
    <ManufacturingClient
      products={products}
      bomItems={bomItems}
      productionOrders={productionOrders}
      consumptionLogs={consumptionLogs}
    />
  );
}
