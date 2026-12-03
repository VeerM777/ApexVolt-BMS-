import { prisma } from "@/lib/prisma";
import { MastersClient } from "./masters-client";

export const dynamic = "force-dynamic";

export default async function MastersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const [products, customers, suppliers] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.customer.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.supplier.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <MastersClient
      products={products}
      customers={customers}
      suppliers={suppliers}
      initialQuery={q || ""}
    />
  );
}
