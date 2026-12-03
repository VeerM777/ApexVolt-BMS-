import { prisma } from "@/lib/prisma";
import { PurchasesClient } from "./purchases-client";

export const dynamic = "force-dynamic";

export default async function PurchasesPage() {
  const [orders, suppliers, products] = await Promise.all([
    prisma.purchaseOrder.findMany({
      include: {
        supplier: { select: { name: true } },
        items: {
          include: { product: { select: { name: true, unit: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.supplier.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.product.findMany({
      select: {
        id: true,
        name: true,
        costPrice: true,
        currentStock: true,
        unit: true,
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <PurchasesClient
      orders={orders}
      suppliers={suppliers}
      products={products}
    />
  );
}
