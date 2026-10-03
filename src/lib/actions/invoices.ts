"use server";

import prisma from "@/lib/prisma";
import { InvoiceSchema, InvoiceFormValues } from "@/types/crm";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function getShopContext() {
  const session = await getServerSession(authOptions);
  
  if (!session || (!session.user?.shopId && session.user?.role !== "SUPERADMIN")) {
    const err = new Error("Unauthorized / Session Expired");
    console.error("[Data Fetch Error] shopId missing or DB query failed:", err.message);
    throw err;
  }

  return {
    shopId: session.user.shopId || null,
    isSuperAdmin: session.user.role === "SUPERADMIN",
  };
}

export async function getInvoices() {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const whereClause: any = {};
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    const invoices = await prisma.invoice.findMany({
      where: whereClause,
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            company: true,
            address: true,
            category: true,
            serviceDate: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, data: invoices };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to fetch invoices" };
  }
}

export async function getInvoiceById(id: string) {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const whereClause: any = { id };
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    const invoice = await prisma.invoice.findFirst({
      where: whereClause,
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            company: true,
            address: true,
            category: true,
            serviceDate: true,
          },
        },
      },
    });

    if (!invoice) {
      return { success: false, error: "Service Bill not found" };
    }

    return { success: true, data: invoice };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to fetch invoice" };
  }
}

export async function createInvoice(data: InvoiceFormValues) {
  try {
    const { shopId } = await getShopContext();
    const validated = InvoiceSchema.parse(data);

    const processedItems = validated.items.map((item) => ({
      ...item,
      amount: item.quantity * item.rate,
    }));

    const amount = processedItems.reduce(
      (acc, item) => acc + item.amount,
      0
    );

    const count = await prisma.invoice.count({
      where: shopId ? { shopId } : undefined,
    });
    const invoiceNumber = `RKR-${new Date().getFullYear()}-${String(count + 1).padStart(3, "0")}`;

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        amount,
        status: "SENT",
        dueDate: new Date(validated.dueDate),
        clientId: validated.clientId,
        shopId: shopId || undefined,
        items: JSON.stringify(processedItems),
      },
    });

    revalidatePath("/dashboard/invoices");
    revalidatePath("/dashboard");
    return { success: true, data: invoice };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create invoice" };
  }
}

export async function updateInvoice(
  id: string,
  data: InvoiceFormValues & { status?: string }
) {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const validated = InvoiceSchema.parse(data);

    const whereClause: any = { id };
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    const processedItems = validated.items.map((item) => ({
      ...item,
      amount: item.quantity * item.rate,
    }));

    const amount = processedItems.reduce(
      (acc, item) => acc + item.amount,
      0
    );

    const invoice = await prisma.invoice.update({
      where: whereClause,
      data: {
        amount,
        status: data.status || undefined,
        dueDate: new Date(validated.dueDate),
        clientId: validated.clientId,
        items: JSON.stringify(processedItems),
      },
    });

    revalidatePath("/dashboard/invoices");
    revalidatePath(`/dashboard/invoices/${id}`);
    revalidatePath("/dashboard");
    return { success: true, data: invoice };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update invoice" };
  }
}

export async function updateInvoiceStatus(id: string, status: string) {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const whereClause: any = { id };
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    const invoice = await prisma.invoice.update({
      where: whereClause,
      data: { status },
    });

    revalidatePath("/dashboard/invoices");
    revalidatePath(`/dashboard/invoices/${id}`);
    revalidatePath("/dashboard");
    return { success: true, data: invoice };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update status" };
  }
}

export async function deleteInvoice(id: string) {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const whereClause: any = { id };
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    await prisma.invoice.delete({ where: whereClause });
    revalidatePath("/dashboard/invoices");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete invoice" };
  }
}
