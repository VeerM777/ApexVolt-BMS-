"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireActionSession } from "@/lib/session";

const productSchema = z.object({
  sku: z.string().min(2),
  name: z.string().min(2),
  category: z.string().min(2),
  type: z.enum(["RAW_MATERIAL", "FINISHED_GOOD"]),
  unit: z.enum(["PCS", "KG", "MTR", "BOX", "LTR"]),
  costPrice: z.coerce.number().min(0),
  sellingPrice: z.coerce.number().min(0),
  currentStock: z.coerce.number().min(0),
  reorderLevel: z.coerce.number().min(0),
  description: z.string().optional(),
  showOnWebsite: z.boolean().optional(),
});

export async function createProduct(formData: FormData) {
  const session = await requireActionSession(false);

  const parsed = productSchema.safeParse({
    sku: formData.get("sku"),
    name: formData.get("name"),
    category: formData.get("category"),
    type: formData.get("type"),
    unit: formData.get("unit"),
    costPrice: formData.get("costPrice"),
    sellingPrice: formData.get("sellingPrice"),
    currentStock: formData.get("currentStock"),
    reorderLevel: formData.get("reorderLevel"),
    description: formData.get("description") || undefined,
    showOnWebsite: formData.get("showOnWebsite") === "on",
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid product." };
  }

  const existing = await prisma.product.findUnique({ where: { sku: parsed.data.sku } });
  if (existing) {
    return { ok: false, error: "SKU already exists." };
  }

  await prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        sku: parsed.data.sku,
        name: parsed.data.name,
        category: parsed.data.category,
        type: parsed.data.type,
        unit: parsed.data.unit,
        costPrice: parsed.data.costPrice,
        sellingPrice: parsed.data.sellingPrice,
        currentStock: parsed.data.currentStock,
        reorderLevel: parsed.data.reorderLevel,
        description: parsed.data.description || null,
        showOnWebsite: parsed.data.showOnWebsite ?? false,
      },
    });

    if (parsed.data.currentStock > 0) {
      await tx.stockMovement.create({
        data: {
          productId: product.id,
          changeQty: parsed.data.currentStock,
          balanceAfter: parsed.data.currentStock,
          reason: "OPENING_STOCK",
          reference: "MASTER-CREATE",
          notes: "Initial stock on product creation",
          createdById: session.user.id,
        },
      });
    }
  });

  revalidatePath("/dashboard/masters");
  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard/reports");
  revalidatePath("/dashboard/sales");
  revalidatePath("/dashboard/purchases");
  revalidatePath("/dashboard/manufacturing");
  revalidatePath("/products");
  revalidatePath("/contact");
  revalidatePath("/");
  return { ok: true };
}

export async function toggleProductWebsite(productId: string, nextValue: boolean) {
  await requireActionSession(false);
  await prisma.product.update({
    where: { id: productId },
    data: { showOnWebsite: nextValue },
  });
  revalidatePath("/dashboard/masters");
  revalidatePath("/products");
  revalidatePath("/contact");
  revalidatePath("/");
  return { ok: true };
}

const partySchema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  email: z.string().optional(),
  phone: z.string().optional(),
  gstin: z.string().optional(),
  city: z.string().optional(),
  address: z.string().optional(),
});

export async function createCustomer(formData: FormData) {
  await requireActionSession(false);
  const parsed = partySchema.safeParse({
    code: formData.get("code"),
    name: formData.get("name"),
    email: formData.get("email") || undefined,
    phone: formData.get("phone") || undefined,
    gstin: formData.get("gstin") || undefined,
    city: formData.get("city") || undefined,
    address: formData.get("address") || undefined,
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid customer." };
  }

  await prisma.customer.create({ data: parsed.data });
  revalidatePath("/dashboard/masters");
  revalidatePath("/dashboard/sales");
  return { ok: true };
}

export async function createSupplier(formData: FormData) {
  await requireActionSession(false);
  const parsed = partySchema.safeParse({
    code: formData.get("code"),
    name: formData.get("name"),
    email: formData.get("email") || undefined,
    phone: formData.get("phone") || undefined,
    gstin: formData.get("gstin") || undefined,
    city: formData.get("city") || undefined,
    address: formData.get("address") || undefined,
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid supplier." };
  }

  await prisma.supplier.create({ data: parsed.data });
  revalidatePath("/dashboard/masters");
  revalidatePath("/dashboard/purchases");
  return { ok: true };
}
