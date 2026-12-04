import Link from "next/link";
import { getCurrentSession } from "@/lib/session";
import { RefreshButton } from "@/components/refresh-button";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4] text-[#181613]">
      <header className="sticky top-0 z-30 border-b border-[#e7e0d6] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <div>
              <div className="text-lg font-semibold tracking-tight">
                ApexVolt <span className="text-[#9a6e24]">Systems</span>
              </div>
              <p className="text-[11px] text-[#6b6359] -mt-0.5">
                Industrial Control &amp; Switchgear
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#4a443d]">
            <Link href="/" className="hover:text-[#181613] transition-colors">
              Home
            </Link>
            <Link href="/products" className="hover:text-[#181613] transition-colors">
              Products
            </Link>
            <Link href="/contact" className="hover:text-[#181613] transition-colors">
              Contact &amp; Enquiry
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <RefreshButton />
            <Link
              href="/contact"
              className="hidden sm:inline-flex items-center rounded-lg border border-[#e7e0d6] bg-white px-3.5 py-2 text-xs font-medium text-[#181613] hover:bg-[#f5f0e8] transition-colors"
            >
              Request Quote
            </Link>
            <Link
              href={session ? "/dashboard" : "/login"}
              className="inline-flex items-center rounded-lg bg-[#141413] px-4 py-2 text-xs font-medium text-white hover:bg-[#292524] transition-colors"
            >
              {session ? "Open BMS Portal" : "Staff Login"}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#e7e0d6] bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-[#6b6359]">
          <div>
            <span className="font-semibold text-[#181613]">ApexVolt Systems</span>{" "}
            — Precision Control Panels &amp; Industrial Automation
          </div>
          <div className="flex items-center gap-6">
            <Link href="/products" className="hover:text-[#181613]">
              Catalog
            </Link>
            <Link href="/contact" className="hover:text-[#181613]">
              Enquiries
            </Link>
            <Link href="/login" className="hover:text-[#181613]">
              BMS Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
