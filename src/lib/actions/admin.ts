"use server";

import prisma from "@/lib/prisma";
import bcryptjs from "bcryptjs";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getAdminData() {
  try {
    const users = await prisma.user.findMany({
      include: {
        shop: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const shopsCount = await prisma.shop.count();
    const clientsCount = await prisma.client.count();
    const invoicesCount = await prisma.invoice.count();
    const totalPlatformRevenue = await prisma.invoice.aggregate({
      _sum: { amount: true },
    });

    return {
      success: true,
      data: users,
      metrics: {
        shopsCount,
        clientsCount,
        invoicesCount,
        revenue: totalPlatformRevenue._sum.amount || 0,
      },
    };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to fetch admin data" };
  }
}

export async function toggleUserActive(userId: string, isActive: boolean) {
  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { isActive },
    });
    revalidatePath("/superadmin");
    return { success: true, data: user };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update user access" };
  }
}

export async function updatePaymentStatus(shopId: string, status: "VERIFIED" | "PENDING" | "REJECTED") {
  try {
    const shop = await prisma.shop.update({
      where: { id: shopId },
      data: { paymentStatus: status },
    });

    if (shop.ownerId) {
      await prisma.user.update({
        where: { id: shop.ownerId },
        data: { isActive: status === "VERIFIED" },
      });
    }

    revalidatePath("/superadmin");
    return { success: true, shop };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update payment status" };
  }
}

export async function extendPlanDays(userId: string, days: number = 30) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { shop: true },
    });

    if (!user) {
      return { success: false, error: "User not found" };
    }

    const currentExpiry =
      user.planExpiry && new Date(user.planExpiry) > new Date()
        ? new Date(user.planExpiry)
        : new Date();

    const newExpiry = new Date(currentExpiry.getTime() + days * 24 * 60 * 60 * 1000);

    // Update User
    await prisma.user.update({
      where: { id: userId },
      data: {
        planType: "PREMIUM",
        planExpiry: newExpiry,
        isActive: true,
      },
    });

    // Update Shop if linked
    if (user.shopId) {
      await prisma.shop.update({
        where: { id: user.shopId },
        data: {
          planType: "PREMIUM",
          planExpiry: newExpiry,
          subscriptionPlan: "PREMIUM",
          subscriptionExpires: newExpiry,
          paymentStatus: "VERIFIED",
        },
      });
    }

    revalidatePath("/superadmin");
    return { success: true, newExpiry };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to extend subscription plan" };
  }
}

export async function createShopByAdmin(data: {
  ownerName: string;
  ownerEmail: string;
  ownerPassword?: string;
  shopName: string;
  planChoice: "FREE_TRIAL" | "MONTHLY" | "TWO_MONTHS" | "YEARLY";
}) {
  try {
    const { ownerName, ownerEmail, ownerPassword, shopName, planChoice } = data;

    if (!ownerEmail?.trim() || !shopName?.trim()) {
      return { success: false, error: "Owner email and shop name are required" };
    }

    const email = ownerEmail.toLowerCase().trim();
    let user = await prisma.user.findUnique({ where: { email } });

    const passwordHash = ownerPassword
      ? bcryptjs.hashSync(ownerPassword, 10)
      : bcryptjs.hashSync("SaurXPass123", 10);

    let planExpiry = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000);
    if (planChoice === "MONTHLY") planExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    else if (planChoice === "TWO_MONTHS") planExpiry = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
    else if (planChoice === "YEARLY") planExpiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: ownerName?.trim() || "Shop Owner",
          email,
          password: passwordHash,
          role: "SHOP_OWNER",
          planType: planChoice,
          planExpiry,
          isActive: true,
        },
      });
    }

    // Create Shop
    const shop = await prisma.shop.create({
      data: {
        name: shopName.trim(),
        planType: planChoice,
        planExpiry,
        subscriptionPlan: planChoice,
        subscriptionStarts: new Date(),
        subscriptionExpires: planExpiry,
        paymentStatus: "VERIFIED",
        ownerId: user.id,
      },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { shopId: shop.id, planType: planChoice, planExpiry, isActive: true },
    });

    // Seed default stages & categories safely
    const defaultStages = [
      { name: "New Enquiry", order: 1, color: "#3b82f6", shopId: shop.id },
      { name: "Waiting for Parts", order: 2, color: "#a855f7", shopId: shop.id },
      { name: "Repaired", order: 3, color: "#22c55e", shopId: shop.id },
      { name: "Cancelled", order: 4, color: "#ef4444", shopId: shop.id },
    ];
    for (const s of defaultStages) {
      await prisma.pipelineStage
        .upsert({
          where: { name_shopId: { name: s.name, shopId: shop.id } },
          update: {},
          create: s,
        })
        .catch(() => {});
    }

    const defaultCategories = [
      { name: "Refrigerator", description: "Refrigerators & Cooling Units", shopId: shop.id },
      { name: "Washing Machine", description: "Automatic & Semi Washing Machines", shopId: shop.id },
      { name: "Microwave", description: "Ovens & Microwaves", shopId: shop.id },
    ];
    for (const c of defaultCategories) {
      await prisma.productCategory
        .upsert({
          where: { name_shopId: { name: c.name, shopId: shop.id } },
          update: {},
          create: c,
        })
        .catch(() => {});
    }

    revalidatePath("/superadmin");
    return { success: true, shop };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create shop" };
  }
}

export async function deleteUser(userId: string) {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user?.shopId) {
      await prisma.shop.delete({ where: { id: user.shopId } }).catch(() => {});
    }
    await prisma.user.delete({ where: { id: userId } });
    revalidatePath("/superadmin");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete user" };
  }
}

export async function updateShopSubscription(
  shopIdOrData:
    | string
    | {
        shopId: string;
        subscriptionStarts: string | Date;
        subscriptionExpires: string | Date;
        planType?: string;
        subscriptionStatus?: string;
      },
  subscriptionStartsParam?: string | Date,
  subscriptionExpiresParam?: string | Date,
  planTypeParam?: string,
  subscriptionStatusParam?: string
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "SUPERADMIN") {
      return { success: false, error: "Unauthorized: Super Admin access required" };
    }

    let shopId: string;
    let subscriptionStarts: string | Date;
    let subscriptionExpires: string | Date;
    let planType: string | undefined;
    let subscriptionStatus: string | undefined;

    if (typeof shopIdOrData === "object" && shopIdOrData !== null) {
      shopId = shopIdOrData.shopId;
      subscriptionStarts = shopIdOrData.subscriptionStarts;
      subscriptionExpires = shopIdOrData.subscriptionExpires;
      planType = shopIdOrData.planType;
      subscriptionStatus = shopIdOrData.subscriptionStatus;
    } else {
      shopId = shopIdOrData;
      subscriptionStarts = subscriptionStartsParam!;
      subscriptionExpires = subscriptionExpiresParam!;
      planType = planTypeParam;
      subscriptionStatus = subscriptionStatusParam;
    }

    if (!shopId) {
      return { success: false, error: "Shop ID is required" };
    }

    const starts = new Date(subscriptionStarts);
    const expires = new Date(subscriptionExpires);

    if (isNaN(starts.getTime()) || isNaN(expires.getTime())) {
      return { success: false, error: "Invalid date format provided" };
    }

    const updateData: any = {
      subscriptionStarts: starts,
      subscriptionExpires: expires,
      planExpiry: expires,
    };

    if (planType) {
      updateData.subscriptionPlan = planType;
      updateData.planType = planType;
    }

    if (subscriptionStatus) {
      updateData.paymentStatus = subscriptionStatus;
    }

    const shop = await prisma.shop.update({
      where: { id: shopId },
      data: updateData,
    });

    if (shop.ownerId) {
      const userUpdateData: any = {
        planExpiry: expires,
      };
      if (planType) {
        userUpdateData.planType = planType;
      }
      if (subscriptionStatus === "VERIFIED") {
        userUpdateData.isActive = true;
      }
      await prisma.user.update({
        where: { id: shop.ownerId },
        data: userUpdateData,
      });
    }

    revalidatePath("/superadmin");
    revalidatePath("/dashboard");
    return { success: true, shop };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update shop subscription" };
  }
}

export const updateShopDates = updateShopSubscription;

