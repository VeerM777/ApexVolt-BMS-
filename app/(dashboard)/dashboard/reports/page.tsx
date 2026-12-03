import { prisma } from "@/lib/prisma";
import { ReportsClient } from "./reports-client";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const [salesOrders, purchaseOrders, products] = await Promise.all([
    prisma.salesOrder.findMany({
      include: { customer: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.purchaseOrder.findMany({
      include: { supplier: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <ReportsClient
      sales={salesOrders.map((o) => ({
        orderNumber: o.orderNumber,
        invoiceNumber: o.invoiceNumber,
        customerName: o.customer.name,
        status: o.status,
        totalAmount: o.totalAmount,
        createdAt: o.createdAt,
      }))}
      purchases={purchaseOrders.map((p) => ({
        poNumber: p.poNumber,
        supplierName: p.supplier.name,
        status: p.status,
        totalAmount: p.totalAmount,
        createdAt: p.createdAt,
      }))}
      stocks={products.map((p) => ({
        sku: p.sku,
        name: p.name,
        type: p.type,
        unit: p.unit,
        currentStock: p.currentStock,
        costPrice: p.costPrice,
        valuation: Math.round(p.currentStock * p.costPrice * 100) / 100,
      }))}
    />
  );
}
