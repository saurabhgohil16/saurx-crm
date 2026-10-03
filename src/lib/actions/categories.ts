"use server";

import prisma from "@/lib/prisma";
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

const DEFAULT_CATEGORIES = [
  "Refrigerator",
  "Washing Machine",
  "Microwave",
  "Air Conditioner",
  "General Appliance",
];

export async function getCategories() {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const whereClause: any = {};
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    let categories = await prisma.productCategory.findMany({
      where: whereClause,
      orderBy: { name: "asc" },
    });

    // Seed shop defaults if empty and valid shopId exists
    if (categories.length === 0 && shopId) {
      const validShop = await prisma.shop.findUnique({ where: { id: shopId } });
      if (validShop) {
        for (const name of DEFAULT_CATEGORIES) {
          await prisma.productCategory.upsert({
            where: { name_shopId: { name, shopId } },
            update: {},
            create: { name, description: `${name} service & repairs`, shopId },
          }).catch(() => {});
        }
        categories = await prisma.productCategory.findMany({
          where: whereClause,
          orderBy: { name: "asc" },
        });
      }
    }

    return { success: true, data: categories };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to fetch categories" };
  }
}

export async function createCategory(name: string, description?: string) {
  try {
    const { shopId } = await getShopContext();
    if (!name.trim()) {
      return { success: false, error: "Category name is required" };
    }

    const category = await prisma.productCategory.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        shopId: shopId || undefined,
      },
    });

    revalidatePath("/dashboard/clients");
    return { success: true, data: category };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create category" };
  }
}

export async function updateCategory(id: string, name: string, description?: string) {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    if (!name.trim()) {
      return { success: false, error: "Category name is required" };
    }

    const whereClause: any = { id };
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    const category = await prisma.productCategory.update({
      where: whereClause,
      data: {
        name: name.trim(),
        description: description?.trim() || null,
      },
    });

    revalidatePath("/dashboard/clients");
    return { success: true, data: category };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update category" };
  }
}

export async function deleteCategory(id: string) {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const whereClause: any = { id };
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    await prisma.productCategory.delete({
      where: whereClause,
    });

    revalidatePath("/dashboard/clients");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete category" };
  }
}
