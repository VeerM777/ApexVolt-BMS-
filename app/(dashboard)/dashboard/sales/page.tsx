import { prisma } from "@/lib/prisma";
import { SalesClient } from "./sales-client";

export const dynamic = "force-dynamic";

export default async function SalesPage() {
  const [quotations, orders, customers, products] = await Promise.all([
    prisma.quotation.findMany({
      include: {
        customer: { select: { name: true, email: true } },
        items: {
          include: {
            product: { select: { name: true, sku: true, unit: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.salesOrder.findMany({
      include: {
        customer: {
          select: { name: true, gstin: true, city: true, address: true },
        },
        items: {
          include: {
            product: { select: { name: true, sku: true, unit: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.product.findMany({
      select: {
        id: true,
        name: true,
        sku: true,
        sellingPrice: true,
        currentStock: true,
        unit: true,
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <SalesClient
      quotations={quotations}
      orders={orders}
      customers={customers}
      products={products}
    />
  );
}
