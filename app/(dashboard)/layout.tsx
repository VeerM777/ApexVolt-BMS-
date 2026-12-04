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

  const [lowStockRows, newEnquiriesCount, approvedQuotesCount] =
    await Promise.all([
      prisma.$queryRaw<{ count: number }[]>`
        SELECT COUNT(*)::int AS count
        FROM "Product"
        WHERE "currentStock" <= "reorderLevel"
      `,
      prisma.enquiry.count({ where: { status: "NEW" } }),
      prisma.quotation.count({ where: { status: "APPROVED" } }),
    ]);

  const lowStockCount = lowStockRows[0]?.count ?? 0;

  return (
    <DashboardShell
      user={{
        name: session.user.name,
        email: session.user.email,
        role: session.user.role || "STAFF",
      }}
      lowStockCount={lowStockCount}
      newEnquiriesCount={newEnquiriesCount}
      approvedQuotesCount={approvedQuotesCount}
    >
      {children}
    </DashboardShell>
  );
}
