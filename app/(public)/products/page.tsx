import Link from "next/link";
import { Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PublicProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() || "";

  const products = await prisma.product.findMany({
    where: {
      showOnWebsite: true,
      ...(query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { sku: { contains: query, mode: "insensitive" } },
              { category: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3 py-1 text-xs font-medium text-[#9a6e24]">
              <Package className="h-3.5 w-3.5" />
              Live Product Directory
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
              Products &amp; Solutions
            </h1>
            <p className="mt-1 text-sm text-[#6b6359]">
              Directly synchronized with our internal BMS master inventory.
            </p>
          </div>

          <form className="flex items-center gap-2">
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search products or SKU..."
              className="w-full sm:w-64 rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2 text-sm focus:border-[#9a6e24] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#141413] px-4 py-2 text-sm font-medium text-white hover:bg-[#292524]"
            >
              Filter
            </button>
          </form>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#e7e0d6] bg-white p-12 text-center text-sm text-[#6b6359]">
          No published products matched your search.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex flex-col justify-between rounded-xl border border-[#e7e0d6] bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-[#fbf4e4] border border-[#edd8ad] px-2.5 py-0.5 text-[11px] font-medium text-[#9a6e24]">
                    {product.category}
                  </span>
                  <span className="text-xs font-mono text-[#6b6359]">
                    {product.sku}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-semibold">{product.name}</h2>
                <p className="mt-2 text-sm text-[#6b6359]">
                  {product.description || "Standard industrial product."}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#e7e0d6] pt-4">
                <div>
                  <div className="text-xs text-[#6b6359]">
                    Stock: {product.currentStock} {product.unit}
                  </div>
                  <div className="text-base font-bold">
                    {formatCurrency(product.sellingPrice)}
                  </div>
                </div>
                <Link
                  href="/contact"
                  className="rounded-lg bg-[#141413] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#292524]"
                >
                  Request Quote
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
