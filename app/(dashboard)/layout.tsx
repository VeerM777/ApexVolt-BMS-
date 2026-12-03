import { prisma } from "@/lib/prisma";
import { requirePageSession } from "@/lib/session";
import { DashboardShell } from "@/components/dashboard/shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requirePageSession();

  const [products, newEnquiriesCount] = await Promise.all([
    prisma.product.findMany({
      select: { currentStock: true, reorderLevel: true },
    }),
    prisma.enquiry.count({ where: { status: "NEW" } }),
  ]);

  const lowStockCount = products.filter(
    (p) => p.currentStock <= p.reorderLevel
  ).length;

  return (
    <DashboardShell
      user={{
        name: session.user.name,
        email: session.user.email,
        role: session.user.role || "STAFF",
      }}
      lowStockCount={lowStockCount}
      newEnquiriesCount={newEnquiriesCount}
    >
      {children}
    </DashboardShell>
  );
}
