import { Mail, MapPin, Phone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { EnquiryForm } from "./enquiry-form";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const products = await prisma.product.findMany({
    where: { showOnWebsite: true },
    select: {
      id: true,
      sku: true,
      name: true,
      unit: true,
      sellingPrice: true,
      currentStock: true,
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-sm">
            <span className="rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3 py-1 text-xs font-medium text-[#9a6e24]">
              Get in Touch
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight">
              Product &amp; Quote Enquiry
            </h1>
            <p className="mt-2 text-sm text-[#6b6359]">
              Select the exact products and quantities you need. Your structured
              request goes straight into our BMS sales desk.
            </p>

            <div className="mt-6 space-y-4 text-sm text-[#4a443d]">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#9a6e24] mt-0.5" />
                <span>Plot 18, Industrial Automation Park, Pune 411026</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#9a6e24]" />
                <span>+91 20 2740 8800</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#9a6e24]" />
                <span>sales@apexvolt.in</span>
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-3 rounded-2xl border border-[#e7e0d6] bg-white p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Request a Quotation</h2>
          <EnquiryForm products={products} />
        </div>
      </div>
    </div>
  );
}
