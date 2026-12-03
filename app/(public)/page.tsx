import Link from "next/link";
import { ArrowRight, CheckCircle2, Cpu, Factory, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featuredProducts = await prisma.product.findMany({
    where: { showOnWebsite: true },
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  return (
    <div>
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-20">
        <div className="rounded-2xl border border-[#e7e0d6] bg-white p-8 sm:p-12 shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3.5 py-1 text-xs font-medium text-[#9a6e24]">
            <Factory className="h-3.5 w-3.5" />
            ISO-Grade Industrial Switchgear &amp; Control Systems
          </div>

          <h1 className="mt-5 max-w-3xl text-3xl sm:text-5xl font-bold tracking-tight text-[#181613] leading-tight">
            Engineered Power Control &amp; Reliable Industrial Automation.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#6b6359] leading-relaxed">
            ApexVolt Systems designs, manufactures, and services precision PCC
            control panels, motor starter units, and distribution boards—backed
            by real-time inventory, BOM manufacturing, and responsive service.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#e7e0d6] pt-8 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-[#9a6e24] mt-0.5" />
              <div>
                <div className="text-sm font-semibold">Certified Quality</div>
                <p className="text-xs text-[#6b6359]">
                  Every panel is load-tested and traceable via BOM &amp; serial records.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Cpu className="h-5 w-5 text-[#9a6e24] mt-0.5" />
              <div>
                <div className="text-sm font-semibold">Live Inventory Visibility</div>
                <p className="text-xs text-[#6b6359]">
                  Direct synchronization with our internal BMS production &amp; stock desk.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-[#9a6e24] mt-0.5" />
              <div>
                <div className="text-sm font-semibold">Dedicated Field Service</div>
                <p className="text-xs text-[#6b6359]">
                  Rapid maintenance tickets &amp; preventive calibration support.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live DB-Driven Featured Products */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-20">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9a6e24]">
              Live Catalog from Neon DB
            </p>
            <h2 className="text-2xl font-bold tracking-tight">
              Featured Industrial Products
            </h2>
          </div>
          <Link
            href="/products"
            className="text-sm font-medium text-[#181613] hover:text-[#9a6e24] inline-flex items-center gap-1"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {featuredProducts.map((product) => (
            <div
              key={product.id}
              className="flex flex-col justify-between rounded-xl border border-[#e7e0d6] bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#fbf4e4] border border-[#edd8ad] px-2.5 py-0.5 text-[11px] font-medium text-[#9a6e24]">
                    {product.category}
                  </span>
                  <span className="text-xs font-mono text-[#6b6359]">
                    {product.sku}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-semibold text-[#181613]">
                  {product.name}
                </h3>
                <p className="mt-2 text-sm text-[#6b6359] line-clamp-3">
                  {product.description || "Industrial-grade engineered assembly."}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#e7e0d6] pt-4">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#6b6359]">
                    Unit Price
                  </div>
                  <div className="text-base font-bold text-[#181613]">
                    {formatCurrency(product.sellingPrice)}
                  </div>
                </div>
                <Link
                  href="/contact"
                  className="rounded-lg bg-[#141413] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#292524]"
                >
                  Enquire
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
