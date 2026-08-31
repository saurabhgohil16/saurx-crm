"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function completeOnboarding(formData: {
  shopName: string;
  planChoice: "FREE_TRIAL" | "MONTHLY" | "TWO_MONTHS" | "YEARLY";
  utrNumber?: string;
}) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized session. Please log in again." };
    }

    const userId = session.user.id;
    const { shopName, planChoice, utrNumber } = formData;

    if (!shopName?.trim()) {
      return { success: false, error: "Shop name is required." };
    }

    const isTrial = planChoice === "FREE_TRIAL";

    if (!isTrial && (!utrNumber || !utrNumber.trim())) {
      return { success: false, error: "Please enter your 12-digit UTR / Transaction ID for the paid plan." };
    }

    // Determine Plan Expiry Date
    let days = 15; // FREE_TRIAL default
    if (planChoice === "MONTHLY") days = 30;
    else if (planChoice === "TWO_MONTHS") days = 60;
    else if (planChoice === "YEARLY") days = 365;

    const subscriptionExpires = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    const paymentStatus = isTrial ? "VERIFIED" : "PENDING";
    const cleanedUtr = isTrial ? null : utrNumber?.trim() || null;

    // 1. Check if user already owns a shop
    const existingShop = await prisma.shop.findUnique({
      where: { ownerId: userId },
    });

    if (existingShop) {
      const updatedShop = await prisma.shop.update({
        where: { id: existingShop.id },
        data: {
          name: shopName.trim(),
          planType: planChoice,
          planExpiry: subscriptionExpires,
          subscriptionPlan: planChoice,
          subscriptionExpires,
          utrNumber: cleanedUtr,
          paymentStatus,
        },
      });

      await prisma.user.update({
        where: { id: userId },
        data: {
          shopId: updatedShop.id,
          planType: planChoice,
          planExpiry: subscriptionExpires,
          isActive: true,
        },
      });

      revalidatePath("/dashboard");
      return { success: true, shopId: updatedShop.id };
    }

    // 2. Create new Shop record
    const shop = await prisma.shop.create({
      data: {
        name: shopName.trim(),
        planType: planChoice,
        planExpiry: subscriptionExpires,
        subscriptionPlan: planChoice,
        subscriptionExpires,
        utrNumber: cleanedUtr,
        paymentStatus,
        ownerId: userId,
      },
    });

    // 3. Update User with shopId, planType, planExpiry, and isActive
    await prisma.user.update({
      where: { id: userId },
      data: {
        shopId: shop.id,
        planType: planChoice,
        planExpiry: subscriptionExpires,
        isActive: true,
      },
    });

    // 4. Create Company Profile safely
    try {
      const existingProfile = await prisma.companyProfile.findFirst({
        where: { shopId: shop.id },
      });

      if (existingProfile) {
        await prisma.companyProfile.update({
          where: { id: existingProfile.id },
          data: { companyName: shopName.trim() },
        });
      } else {
        await prisma.companyProfile.create({
          data: {
            companyName: shopName.trim(),
            shopId: shop.id,
          },
        });
      }
    } catch (e) {
      console.error("Failed to create company profile:", e);
    }

    // 5. Seed Pipeline Stages safely
    try {
      const defaultStages = [
        { name: "New Enquiry", order: 1, color: "#3b82f6", shopId: shop.id },
        { name: "Waiting for Parts", order: 2, color: "#a855f7", shopId: shop.id },
        { name: "Repaired", order: 3, color: "#22c55e", shopId: shop.id },
        { name: "Cancelled", order: 4, color: "#ef4444", shopId: shop.id },
      ];

      for (const stage of defaultStages) {
        await prisma.pipelineStage.upsert({
          where: { name_shopId: { name: stage.name, shopId: shop.id } },
          update: {},
          create: stage,
        });
      }
    } catch (e) {
      console.error("Failed to seed pipeline stages:", e);
    }

    // 6. Seed Product Categories safely
    try {
      const defaultCategories = [
        { name: "Refrigerator", description: "Single Door, Double Door, Side-by-Side & Inverter Models", shopId: shop.id },
        { name: "Washing Machine", description: "Fully Automatic Top/Front Load & Semi Automatic", shopId: shop.id },
        { name: "Microwave", description: "Solo, Grill & Convection Microwave Ovens", shopId: shop.id },
      ];

      for (const cat of defaultCategories) {
        await prisma.productCategory.upsert({
          where: { name_shopId: { name: cat.name, shopId: shop.id } },
          update: {},
          create: cat,
        });
      }
    } catch (e) {
      console.error("Failed to seed product categories:", e);
    }

    revalidatePath("/dashboard");
    revalidatePath("/superadmin");

    return { success: true, shopId: shop.id };
  } catch (error: any) {
    console.error("Onboarding failed:", error);
    return { success: false, error: error?.message || "Failed to complete shop onboarding" };
  }
}
