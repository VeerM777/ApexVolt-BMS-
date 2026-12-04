import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/session";

export const dynamic = "force-dynamic";

const TEN_MINUTES_MS = 10 * 60 * 1000;

export async function GET(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const dismissedAtParam = searchParams.get("since");
  const tenMinutesAgo = new Date(Date.now() - TEN_MINUTES_MS);

  let cutoff = tenMinutesAgo;
  if (dismissedAtParam) {
    const parsed = new Date(dismissedAtParam);
    if (!Number.isNaN(parsed.getTime()) && parsed > cutoff) {
      cutoff = parsed;
    }
  }

  const [lowStockRows, newEnquiriesCount, approvedQuotesCount] =
    await Promise.all([
      prisma.$queryRaw<{ count: number }[]>`
        SELECT COUNT(*)::int AS count
        FROM "Product"
        WHERE "currentStock" <= "reorderLevel"
          AND "updatedAt" >= ${cutoff}
      `,
      prisma.enquiry.count({
        where: {
          status: "NEW",
          createdAt: { gte: cutoff },
        },
      }),
      prisma.quotation.count({
        where: {
          status: "APPROVED",
          approvedAt: { gte: cutoff },
        },
      }),
    ]);

  return NextResponse.json({
    lowStockCount: lowStockRows[0]?.count ?? 0,
    newEnquiriesCount,
    approvedQuotesCount,
    checkedAt: new Date().toISOString(),
  });
}
