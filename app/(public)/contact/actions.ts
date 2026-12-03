"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendEnquiryConfirmationEmail } from "@/lib/mailer";

const enquirySchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(8, "Valid phone number is required"),
  company: z.string().optional(),
  message: z.string().min(10, "Please include a short message (min 10 chars)"),
});

export async function submitEnquiry(formData: FormData) {
  const parsed = enquirySchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    company: formData.get("company") || undefined,
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid input.",
    };
  }

  await prisma.enquiry.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      company: parsed.data.company || null,
      message: parsed.data.message,
      status: "NEW",
    },
  });

  await sendEnquiryConfirmationEmail({
    name: parsed.data.name,
    email: parsed.data.email,
    message: parsed.data.message,
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/services");
  return { ok: true };
}
