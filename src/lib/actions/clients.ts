"use server";

import prisma from "@/lib/prisma";
import { ClientSchema, ClientFormValues } from "@/types/crm";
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

async function ensureAutoInvoiceForRepairedClient(clientId: string, shopId?: string | null) {
  try {
    const existingInvoice = await prisma.invoice.findFirst({
      where: { clientId },
    });

    if (!existingInvoice) {
      const client = await prisma.client.findUnique({ where: { id: clientId } });
      if (!client) return;

      const count = await prisma.invoice.count({
        where: shopId ? { shopId } : undefined,
      });
      const invoiceNumber = `RKR-${new Date().getFullYear()}-${String(count + 1).padStart(3, "0")}`;

      const itemDescription = client.partsUsed
        ? `Repair & Spare Parts: ${client.partsUsed}`
        : client.company
        ? `Service Charge - ${client.company}`
        : `${client.category || "Appliance"} Service & Repair Charge`;

      const items = [
        {
          description: itemDescription,
          quantity: 1,
          rate: client.value || 0,
          amount: client.value || 0,
        },
      ];

      await prisma.invoice.create({
        data: {
          invoiceNumber,
          amount: client.value || 0,
          status: "SENT",
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          clientId: client.id,
          shopId: shopId || client.shopId,
          items: JSON.stringify(items),
        },
      });
      revalidatePath("/dashboard/invoices");
    }
  } catch (err) {
    console.error("Auto-bill generation failed:", err);
  }
}

export async function getClients(search?: string, status?: string, sortBy?: string) {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const whereClause: any = {};

    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    if (search) {
      const searchNum = parseInt(search.replace("#", ""), 10);
      whereClause.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { company: { contains: search } },
        { phone: { contains: search } },
        { referredBy: { contains: search } },
        { partsUsed: { contains: search } },
        ...(!isNaN(searchNum) ? [{ callNumber: searchNum }] : []),
      ];
    }
    if (status && status !== "ALL") {
      whereClause.status = status;
    }

    let orderBy: any = { createdAt: "desc" };
    if (sortBy) {
      switch (sortBy) {
        case "callNumber-asc":
          orderBy = { callNumber: "asc" };
          break;
        case "callNumber-desc":
          orderBy = { callNumber: "desc" };
          break;
        case "name-asc":
          orderBy = { name: "asc" };
          break;
        case "name-desc":
          orderBy = { name: "desc" };
          break;
        case "date-asc":
          orderBy = { createdAt: "asc" };
          break;
        case "date-desc":
          orderBy = { createdAt: "desc" };
          break;
        case "value-desc":
          orderBy = { value: "desc" };
          break;
        case "value-asc":
          orderBy = { value: "asc" };
          break;
        case "status-asc":
          orderBy = { status: "asc" };
          break;
        default:
          orderBy = { createdAt: "desc" };
      }
    }

    const clients = await prisma.client.findMany({
      where: whereClause,
      include: {
        tasks: true,
        invoices: true,
      },
      orderBy,
    });
    return { success: true, data: clients };
  } catch (error: any) {
    console.error("Error fetching clients:", error);
    return { success: false, error: error.message || "Failed to fetch clients" };
  }
}

export async function getClientById(id: string) {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const whereClause: any = { id };
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    const client = await prisma.client.findFirst({
      where: whereClause,
      include: {
        tasks: { orderBy: { dueDate: "asc" } },
        invoices: { orderBy: { createdAt: "desc" } },
      },
    });
    return { success: true, data: client };
  } catch (error: any) {
    return { success: false, error: error.message || "Client not found" };
  }
}

export async function createClient(data: ClientFormValues) {
  try {
    const { shopId } = await getShopContext();
    const validated = ClientSchema.parse(data);

    // Calculate next call number for this shop
    const lastClient = await prisma.client.findFirst({
      where: shopId ? { shopId } : {},
      orderBy: { callNumber: "desc" },
      select: { callNumber: true },
    });
    const nextCallNumber = (lastClient?.callNumber || 0) + 1;

    const clientData: any = {
      ...validated,
      callNumber: nextCallNumber,
      serviceDate: validated.serviceDate ? new Date(validated.serviceDate) : null,
      shopId: shopId || undefined,
    };
    const client = await prisma.client.create({
      data: clientData,
    });

    if (client.status === "Repaired") {
      await ensureAutoInvoiceForRepairedClient(client.id, shopId);
    }

    revalidatePath("/dashboard/clients");
    revalidatePath("/dashboard/pipeline");
    revalidatePath("/dashboard/invoices");
    revalidatePath("/dashboard");
    return { success: true, data: client };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create client" };
  }
}

export async function updateClient(id: string, data: ClientFormValues) {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const validated = ClientSchema.parse(data);

    const whereClause: any = { id };
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    const clientData: any = {
      ...validated,
      serviceDate: validated.serviceDate ? new Date(validated.serviceDate) : null,
    };

    const client = await prisma.client.update({
      where: whereClause,
      data: clientData,
    });

    if (client.status === "Repaired") {
      await ensureAutoInvoiceForRepairedClient(client.id, shopId);
    }

    revalidatePath("/dashboard/clients");
    revalidatePath("/dashboard/pipeline");
    revalidatePath("/dashboard/invoices");
    revalidatePath("/dashboard");
    return { success: true, data: client };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update client" };
  }
}

export async function updateClientStatus(id: string, status: string) {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const whereClause: any = { id };
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    const client = await prisma.client.update({
      where: whereClause,
      data: { status },
    });

    if (status === "Repaired") {
      await ensureAutoInvoiceForRepairedClient(id, shopId);
    }

    revalidatePath("/dashboard/pipeline");
    revalidatePath("/dashboard/clients");
    revalidatePath("/dashboard/invoices");
    revalidatePath("/dashboard");
    return { success: true, data: client };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update status" };
  }
}

export async function deleteClient(id: string) {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const whereClause: any = { id };
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    await prisma.client.delete({
      where: whereClause,
    });
    revalidatePath("/dashboard/clients");
    revalidatePath("/dashboard/pipeline");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete client" };
  }
}

export async function bulkImportClients(records: any[]) {
  try {
    const { shopId } = await getShopContext();
    let createdCount = 0;

    const lastClient = await prisma.client.findFirst({
      where: shopId ? { shopId } : {},
      orderBy: { callNumber: "desc" },
      select: { callNumber: true },
    });
    let nextCallNumber = (lastClient?.callNumber || 0);

    for (const item of records) {
      if (!item.name) continue;

      const whereMatch: any = item.phone
        ? { phone: item.phone }
        : item.email
        ? { email: item.email }
        : null;

      if (whereMatch && shopId) {
        whereMatch.shopId = shopId;
      }

      const existing = whereMatch
        ? await prisma.client.findFirst({ where: whereMatch })
        : null;

      let client;
      if (existing) {
        client = await prisma.client.update({
          where: { id: existing.id },
          data: {
            name: item.name,
            phone: item.phone || existing.phone,
            company: item.company || existing.company,
            address: item.address || existing.address,
            category: item.category || existing.category,
            value: item.value || existing.value,
            status: item.status || existing.status,
            notes: item.notes || existing.notes,
            referredBy: item.referredBy || existing.referredBy,
            partsUsed: item.partsUsed || existing.partsUsed,
            serviceDate: item.serviceDate ? new Date(item.serviceDate) : existing.serviceDate,
          },
        });
      } else {
        nextCallNumber += 1;
        client = await prisma.client.create({
          data: {
            callNumber: nextCallNumber,
            name: item.name,
            email: item.email || null,
            phone: item.phone || "",
            company: item.company || "",
            address: item.address || "",
            category: item.category || "Refrigerator",
            value: item.value || 0,
            status: item.status || "New Enquiry",
            notes: item.notes || "",
            referredBy: item.referredBy || "",
            partsUsed: item.partsUsed || "",
            serviceDate: item.serviceDate ? new Date(item.serviceDate) : null,
            shopId: shopId || undefined,
          },
        });
      }

      if (client.status === "Repaired") {
        await ensureAutoInvoiceForRepairedClient(client.id, shopId);
      }
      createdCount++;
    }

    revalidatePath("/dashboard/clients");
    revalidatePath("/dashboard/pipeline");
    revalidatePath("/dashboard/invoices");
    revalidatePath("/dashboard");

    return { success: true, count: createdCount };
  } catch (error: any) {
    return { success: false, error: error.message || "Bulk import failed" };
  }
}
