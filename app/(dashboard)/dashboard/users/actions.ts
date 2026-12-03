"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireActionSession } from "@/lib/session";

const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["ADMIN", "STAFF"]),
  department: z.string().min(2),
});

export async function createSystemUser(formData: FormData) {
  await requireActionSession(true);

  const parsed = createUserSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
    department: formData.get("department"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid user fields.",
    };
  }

  const exists = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  if (exists) {
    return { ok: false, error: "A user with this email already exists." };
  }

  await auth.api.signUpEmail({
    body: {
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    },
  });

  await prisma.user.update({
    where: { email: parsed.data.email },
    data: {
      role: parsed.data.role,
      department: parsed.data.department,
      emailVerified: true,
    },
  });

  revalidatePath("/dashboard/users");
  return { ok: true };
}

export async function updateUserRole(userId: string, newRole: "ADMIN" | "STAFF") {
  const session = await requireActionSession(true);

  if (session.user.id === userId && newRole !== "ADMIN") {
    return { ok: false, error: "You cannot demote your own active Admin account." };
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role: newRole },
  });

  revalidatePath("/dashboard/users");
  return { ok: true };
}
