import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageSession } from "@/lib/session";
import { UsersClient } from "./users-client";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const session = await requirePageSession();

  if (session.user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" />
        <h1 className="mt-3 text-xl font-bold text-[#181613]">
          Access Restricted (Admin Only)
        </h1>
        <p className="mt-2 text-sm text-[#6b6359]">
          Your current account role is <strong>{session.user.role}</strong>. Only
          administrators can manage system users and permissions.
        </p>
        <Link
          href="/dashboard"
          className="mt-5 inline-flex rounded-lg bg-[#141413] px-4 py-2 text-xs font-medium text-white"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      createdAt: true,
    },
  });

  return <UsersClient users={users} currentUserId={session.user.id} />;
}
