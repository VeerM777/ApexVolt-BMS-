"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireActionSession } from "@/lib/session";
import { sendInvoiceEmail, sendQuotationEmail } from "@/lib/mailer";

export async function createQuotation(input: {
  customerId: string;
  validDays: number;
  notes?: string;
  items: { productId: string; quantity: number }[];
}) {
  const session = await requireActionSession(false);

  if (!input.customerId || input.items.length === 0) {
    return { ok: false, error: "Select a customer and at least one product." };
  }

  const productIds = input.items.map((i) => i.productId);
  const dbProducts = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });
  const priceMap = new Map(dbProducts.map((p) => [p.id, p.sellingPrice]));

  const lineItems = input.items.map((i) => {
    const unitPrice = priceMap.get(i.productId) ?? 0;
    return {
      productId: i.productId,
      quantity: i.quantity,
      unitPrice,
      lineTotal: Math.round(unitPrice * i.quantity * 100) / 100,
    };
  });

  const totalAmount = lineItems.reduce((sum, i) => sum + i.lineTotal, 0);
  const count = await prisma.quotation.count();
  const quoteNumber = `QT-2026-${String(count + 1).padStart(3, "0")}`;

  const created = await prisma.quotation.create({
    data: {
      quoteNumber,
      customerId: input.customerId,
      createdById: session.user.id,
      status: "SENT",
      totalAmount,
      validUntil: new Date(Date.now() + input.validDays * 24 * 60 * 60 * 1000),
      notes: input.notes || null,
      items: { create: lineItems },
    },
    include: {
      customer: true,
      items: {
        include: { product: { select: { name: true, unit: true } } },
      },
    },
  });

  const emailRes = await sendQuotationEmail({
    quotationId: created.id,
    quoteNumber: created.quoteNumber,
    customerName: created.customer.name,
    customerEmail: created.customer.email,
    subtotal: created.totalAmount,
    validUntil: created.validUntil,
    items: created.items.map((i) => ({
      name: i.product.name,
      quantity: i.quantity,
      unit: i.product.unit,
      lineTotal: i.lineTotal,
    })),
  });

  revalidatePath("/dashboard/sales");
  return {
    ok: true,
    emailSent: emailRes.sent,
    emailTarget: emailRes.target,
    emailReason: emailRes.reason,
  };
}

export async function resendQuotationEmail(quotationId: string) {
  await requireActionSession(false);

  const quote = await prisma.quotation.findUnique({
    where: { id: quotationId },
    include: {
      customer: true,
      items: {
        include: { product: { select: { name: true, unit: true } } },
      },
    },
  });

  if (!quote) {
    return { ok: false, error: "Quotation not found." };
  }

  const emailRes = await sendQuotationEmail({
    quotationId: quote.id,
    quoteNumber: quote.quoteNumber,
    customerName: quote.customer.name,
    customerEmail: quote.customer.email,
    subtotal: quote.totalAmount,
    validUntil: quote.validUntil,
    items: quote.items.map((i) => ({
      name: i.product.name,
      quantity: i.quantity,
      unit: i.product.unit,
      lineTotal: i.lineTotal,
    })),
  });

  return {
    ok: emailRes.sent,
    emailTarget: emailRes.target,
    error: emailRes.sent ? undefined : emailRes.reason || "Could not send email.",
  };
}

export async function convertQuotationToOrder(quotationId: string) {
  const session = await requireActionSession(false);

  try {
    await prisma.$transaction(async (tx) => {
      const quote = await tx.quotation.findUnique({
        where: { id: quotationId },
        include: { items: true },
      });
      if (!quote) throw new Error("Quotation not found.");
      if (quote.status === "CONVERTED") {
        throw new Error("Quotation is already converted.");
      }
      if (quote.status !== "APPROVED") {
        throw new Error(
          "Quotation must be approved by the customer before converting to a Sales Order."
        );
      }

      const orderCount = await tx.salesOrder.count();
      const orderNumber = `SO-2026-${String(orderCount + 1).padStart(3, "0")}`;
      const subtotal = quote.totalAmount;
      const taxAmount = Math.round(subtotal * 0.18 * 100) / 100;
      const totalAmount = Math.round((subtotal + taxAmount) * 100) / 100;

      await tx.salesOrder.create({
        data: {
          orderNumber,
          quotationId: quote.id,
          customerId: quote.customerId,
          createdById: session.user.id,
          status: "CONFIRMED",
          subtotal,
          taxAmount,
          totalAmount,
          items: {
            create: quote.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              lineTotal: item.lineTotal,
            })),
          },
        },
      });

      await tx.quotation.update({
        where: { id: quote.id },
        data: { status: "CONVERTED" },
      });
    });
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Conversion failed.",
    };
  }

  revalidatePath("/dashboard/sales");
  return { ok: true };
}

export async function dispatchAndInvoiceOrder(salesOrderId: string) {
  const session = await requireActionSession(false);

  let dispatchedInfo: {
    invoiceNumber: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string | null;
    totalAmount: number;
  } | null = null;

  try {
    await prisma.$transaction(async (tx) => {
      const order = await tx.salesOrder.findUnique({
        where: { id: salesOrderId },
        include: {
          customer: true,
          items: { include: { product: true } },
        },
      });
      if (!order) throw new Error("Sales order not found.");
      if (order.status === "DISPATCHED") {
        throw new Error("Order already dispatched and invoiced.");
      }

      for (const item of order.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });
        if (!product) throw new Error("Product not found.");
        if (product.currentStock < item.quantity) {
          throw new Error(
            `Insufficient stock for ${product.name}. Available: ${product.currentStock} ${product.unit}, Required: ${item.quantity}.`
          );
        }

        const nextBalance = product.currentStock - item.quantity;
        await tx.product.update({
          where: { id: product.id },
          data: { currentStock: nextBalance },
        });

        await tx.stockMovement.create({
          data: {
            productId: product.id,
            changeQty: -item.quantity,
            balanceAfter: nextBalance,
            reason: "SALE",
            reference: order.orderNumber,
            notes: `Dispatched against ${order.orderNumber}`,
            createdById: session.user.id,
          },
        });
      }

      const invoiceNumber = order.orderNumber.replace("SO-", "INV-");
      await tx.salesOrder.update({
        where: { id: order.id },
        data: {
          status: "DISPATCHED",
          invoiceNumber,
          dispatchedAt: new Date(),
        },
      });

      dispatchedInfo = {
        invoiceNumber,
        orderNumber: order.orderNumber,
        customerName: order.customer.name,
        customerEmail: order.customer.email,
        totalAmount: order.totalAmount,
      };
    });
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Dispatch failed.",
    };
  }

  let emailSent = false;
  let emailTarget: string | undefined;
  if (dispatchedInfo) {
    const info = dispatchedInfo as {
      invoiceNumber: string;
      orderNumber: string;
      customerName: string;
      customerEmail: string | null;
      totalAmount: number;
    };
    const emailRes = await sendInvoiceEmail(info);
    emailSent = emailRes.sent;
    emailTarget = emailRes.target;
  }

  revalidatePath("/dashboard/sales");
  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard/masters");
  revalidatePath("/dashboard/reports");
  revalidatePath("/dashboard");
  revalidatePath("/products");
  revalidatePath("/contact");
  return { ok: true, emailSent, emailTarget };
}
