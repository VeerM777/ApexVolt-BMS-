"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireActionSession } from "@/lib/session";

const ticketSchema = z.object({
  customerId: z.string().min(1),
  productId: z.string().optional(),
  assignedToId: z.string().optional(),
  subject: z.string().min(3),
  description: z.string().min(5),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  serviceCharge: z.coerce.number().min(0),
});

export async function createServiceTicket(formData: FormData) {
  await requireActionSession(false);

  const parsed = ticketSchema.safeParse({
    customerId: formData.get("customerId"),
    productId: formData.get("productId") || undefined,
    assignedToId: formData.get("assignedToId") || undefined,
    subject: formData.get("subject"),
    description: formData.get("description"),
    priority: formData.get("priority"),
    serviceCharge: formData.get("serviceCharge"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid ticket." };
  }

  const count = await prisma.serviceTicket.count();
  const ticketNumber = `SRV-2026-${String(count + 1).padStart(3, "0")}`;

  await prisma.serviceTicket.create({
    data: {
      ticketNumber,
      customerId: parsed.data.customerId,
      productId: parsed.data.productId || null,
      assignedToId: parsed.data.assignedToId || null,
      subject: parsed.data.subject,
      description: parsed.data.description,
      priority: parsed.data.priority,
      serviceCharge: parsed.data.serviceCharge,
      status: "OPEN",
    },
  });

  revalidatePath("/dashboard/services");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updateTicketStatus(
  id: string,
  status: "OPEN" | "IN_PROGRESS" | "COMPLETED"
) {
  await requireActionSession(false);
  await prisma.serviceTicket.update({ where: { id }, data: { status } });
  revalidatePath("/dashboard/services");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updateEnquiryStatus(
  id: string,
  status: "NEW" | "CONTACTED" | "CLOSED"
) {
  await requireActionSession(false);
  await prisma.enquiry.update({ where: { id }, data: { status } });
  revalidatePath("/dashboard/services");
  revalidatePath("/dashboard");
  return { ok: true };
}
