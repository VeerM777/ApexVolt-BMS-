import { prisma } from "@/lib/prisma";
import { ServicesClient } from "./services-client";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const [tickets, enquiries, customers, products, staffUsers] =
    await Promise.all([
      prisma.serviceTicket.findMany({
        include: {
          customer: { select: { name: true } },
          product: { select: { name: true } },
          assignedTo: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.enquiry.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.customer.findMany({
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      }),
      prisma.product.findMany({
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      }),
      prisma.user.findMany({
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      }),
    ]);

  return (
    <ServicesClient
      tickets={tickets}
      enquiries={enquiries}
      customers={customers}
      products={products}
      staffUsers={staffUsers}
    />
  );
}
