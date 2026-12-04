import { prisma } from "@/lib/prisma";
import { requirePageSession } from "@/lib/session";
import { DashboardShell } from "@/components/dashboard/shell";

export const dynamic = "force-dynamic";

const TEN_MINUTES_MS = 10 * 60 * 1000;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requirePageSession();
  const tenMinutesAgo = new Date(Date.now() - TEN_MINUTES_MS);

  const [lowStockRows, newEnquiriesCount, approvedQuotesCount] =
    await Promise.all([
      prisma.$queryRaw<{ count: number }[]>`
        SELECT COUNT(*)::int AS count
        FROM "Product"
        WHERE "currentStock" <= "reorderLevel"
          AND "updatedAt" >= ${tenMinutesAgo}
      `,
      prisma.enquiry.count({
        where: {
          status: "NEW",
          createdAt: { gte: tenMinutesAgo },
        },
      }),
      prisma.quotation.count({
        where: {
          status: "APPROVED",
          approvedAt: { gte: tenMinutesAgo },
        },
      }),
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
