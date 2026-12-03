import { prisma } from "@/lib/prisma";
import { InventoryClient } from "./inventory-client";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const [products, movements] = await Promise.all([
    prisma.product.findMany({ orderBy: { name: "asc" } }),
    prisma.stockMovement.findMany({
      include: {
        product: { select: { name: true, sku: true, unit: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  return <InventoryClient products={products} movements={movements} />;
}
