"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  LogOut,
  PlusCircle,
  Search,
  X,
  ArrowUpRight,
  Menu,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { RefreshButton } from "@/components/refresh-button";

interface ShellProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
  lowStockCount: number;
  newEnquiriesCount: number;
  approvedQuotesCount: number;
  children: React.ReactNode;
}

export function DashboardShell({
  user,
  lowStockCount,
  newEnquiriesCount,
  approvedQuotesCount,
  children,
}: ShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isAdmin = user.role === "ADMIN";
  const totalAlerts = lowStockCount + newEnquiriesCount + approvedQuotesCount;

  const navItems = [
    { label: "Dashboard", href: "/dashboard", adminOnly: false },
    { label: "User Management", href: "/dashboard/users", adminOnly: true },
    { label: "Master Records", href: "/dashboard/masters", adminOnly: false },
    { label: "Inventory Control", href: "/dashboard/inventory", adminOnly: false },
    { label: "Sales Management", href: "/dashboard/sales", adminOnly: false },
    { label: "Purchase & Sourcing", href: "/dashboard/purchases", adminOnly: false },
    { label: "Manufacturing (BOM)", href: "/dashboard/manufacturing", adminOnly: false },
    { label: "Service & Enquiries", href: "/dashboard/services", adminOnly: false },
    { label: "Reports & Analytics", href: "/dashboard/reports", adminOnly: false },
  ];

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  function handleGlobalSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/dashboard/masters?q=${encodeURIComponent(q)}`);
  }

  return (
    <div className="min-h-screen flex bg-[#faf8f4] text-[#181613]">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Left Fixed Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-[#e7e0d6] bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="px-5 pt-5 pb-4">
          <Link href="/dashboard" className="block">
            <div className="text-lg font-semibold tracking-tight text-[#181613]">
              ApexVolt <span className="text-[#9a6e24]">BMS</span>
            </div>
            <div className="text-[11px] text-[#6b6359]">Business Operations</div>
          </Link>

          {/* Role Governance Card */}
          <div className="mt-4 rounded-xl border border-[#e7e0d6] bg-[#faf6ef] px-3.5 py-2.5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8a7c68]">
              System Governance
            </div>
            <div className="mt-0.5 text-xs font-bold tracking-wide text-[#181613]">
              {user.role}
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          {navItems
            .filter((item) => !item.adminOnly || isAdmin)
            .map((item) => {
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={`block rounded-lg px-3 py-2 text-[13px] transition-colors ${
                    active
                      ? "bg-[#f3ede3] font-semibold text-[#181613]"
                      : "font-medium text-[#575047] hover:bg-[#faf6ef] hover:text-[#181613]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
        </nav>

        {/* Pinned Bottom CTA & Account Footer */}
        <div className="border-t border-[#e7e0d6] p-3.5 space-y-3">
          <button
            type="button"
            onClick={() => setQuickModalOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#141413] px-3.5 py-2.5 text-xs font-medium text-white hover:bg-[#292524] transition-colors"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Quick Transaction Entry
          </button>

          <div className="flex items-center justify-between px-1 text-[11px] text-[#6b6359]">
            <span className="truncate">
              Account: <strong className="text-[#181613]">{user.name}</strong>
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign Out"
              className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-[#6b6359] hover:bg-[#f3ede3] hover:text-[#181613]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[#e7e0d6] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg border border-[#e7e0d6] p-1.5 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <form onSubmit={handleGlobalSearch} className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8a7c68]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search records, SKU, orders, or users..."
                className="w-full rounded-full border border-[#e7e0d6] bg-[#faf8f4] py-1.5 pl-9 pr-4 text-xs text-[#181613] placeholder:text-[#8a7c68] focus:border-[#9a6e24] focus:outline-none"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            <RefreshButton />
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setRoleMenuOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3 py-1 text-[11px] font-semibold text-[#9a6e24] hover:bg-[#f6ead0] transition-colors"
              >
                Role: {user.role}
                <ChevronDown className="h-3 w-3" />
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#e7e0d6] bg-white p-3 shadow-lg">
                  <div className="border-b border-[#e7e0d6] pb-2.5">
                    <div className="text-xs font-semibold text-[#181613] truncate">
                      {user.name}
                    </div>
                    <div className="text-[11px] text-[#6b6359] truncate">
                      {user.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="mt-2 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Log out
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setRoleMenuOpen(false);
                }}
                className="relative rounded-full border border-[#e7e0d6] bg-white p-1.5 text-[#575047] hover:bg-[#faf6ef]"
              >
                <Bell className="h-4 w-4" />
                {totalAlerts > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#9a6e24] text-[10px] font-bold text-white">
                    {totalAlerts}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#e7e0d6] bg-white p-4 shadow-lg">
                  <div className="flex items-center justify-between border-b border-[#e7e0d6] pb-2">
                    <span className="text-xs font-semibold">System Alerts</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[#6b6359] hover:text-[#181613]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-3 space-y-2.5 text-xs">
                    <Link
                      href="/dashboard/inventory"
                      onClick={() => setNotifOpen(false)}
                      className="block rounded-lg bg-[#faf8f4] p-2.5 hover:bg-[#f3ede3]"
                    >
                      <div className="font-semibold text-amber-800">
                        Low Stock Warnings: {lowStockCount}
                      </div>
                      <div className="text-[#6b6359]">
                        Items at or below reorder level.
                      </div>
                    </Link>
                    <Link
                      href="/dashboard/services"
                      onClick={() => setNotifOpen(false)}
                      className="block rounded-lg bg-[#faf8f4] p-2.5 hover:bg-[#f3ede3]"
                    >
                      <div className="font-semibold text-[#181613]">
                        New Website Enquiries: {newEnquiriesCount}
                      </div>
                      <div className="text-[#6b6359]">
                        Leads submitted from public contact page.
                      </div>
                    </Link>
                    <Link
                      href="/dashboard/sales"
                      onClick={() => setNotifOpen(false)}
                      className="block rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 hover:bg-emerald-100/70"
                    >
                      <div className="font-semibold text-emerald-800">
                        Approved Quotations Ready: {approvedQuotesCount}
                      </div>
                      <div className="text-emerald-700">
                        Customer-approved quotes ready to convert to Sales Order.
                      </div>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 space-y-5">{children}</main>
      </div>

      {/* Quick Transaction Entry Modal */}
      {quickModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Quick Transaction Entry</h3>
              <button
                type="button"
                onClick={() => setQuickModalOpen(false)}
                className="rounded-lg p-1 text-[#6b6359] hover:bg-[#f3ede3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#6b6359]">
              Jump directly to any core operational workflow:
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2.5">
              {[
                {
                  title: "New Sales Quotation / Order",
                  desc: "Create quote or dispatch invoice",
                  href: "/dashboard/sales",
                },
                {
                  title: "New Purchase Order",
                  desc: "Order raw materials from suppliers",
                  href: "/dashboard/purchases",
                },
                {
                  title: "Run Production Order (BOM)",
                  desc: "Convert raw materials into finished goods",
                  href: "/dashboard/manufacturing",
                },
                {
                  title: "Log Service Ticket",
                  desc: "Assign maintenance job card",
                  href: "/dashboard/services",
                },
              ].map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  onClick={() => setQuickModalOpen(false)}
                  className="flex items-center justify-between rounded-xl border border-[#e7e0d6] bg-[#faf8f4] p-3.5 hover:border-[#9a6e24] hover:bg-[#fbf4e4] transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold">{action.title}</div>
                    <div className="text-xs text-[#6b6359]">{action.desc}</div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#9a6e24]" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
