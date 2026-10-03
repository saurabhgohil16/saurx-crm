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
    shopName: session.user.shopName || "My Repair Shop",
    isSuperAdmin: session.user.role === "SUPERADMIN",
  };
}

export async function getCompanyProfile() {
  try {
    const { shopId, shopName } = await getShopContext();

    if (!shopId) {
      // Fallback for admin or unlinked user
      let defaultProfile = await prisma.companyProfile.findFirst();
      return {
        success: true,
        data: defaultProfile || {
          companyName: shopName,
          tagline: "",
          email: "",
          phone: "",
          address: "",
          gstNumber: "",
          logoUrl: "",
        },
      };
    }

    let profile = await prisma.companyProfile.findUnique({
      where: { shopId },
    });

    if (!profile) {
      // Create empty profile for new shop login
      profile = await prisma.companyProfile.create({
        data: {
          companyName: shopName,
          tagline: null,
          email: null,
          phone: null,
          address: null,
          gstNumber: null,
          logoUrl: null,
          shopId,
        },
      });
    }

    return { success: true, data: profile };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to fetch company profile" };
  }
}

export async function updateCompanyProfile(data: {
  companyName: string;
  tagline?: string;
  email?: string;
  phone?: string;
  address?: string;
  gstNumber?: string;
  logoUrl?: string;
}) {
  try {
    const { shopId, shopName } = await getShopContext();

    if (!data.companyName?.trim()) {
      return { success: false, error: "Company name is required" };
    }

    if (!shopId) {
      return { success: false, error: "No shop linked to current user" };
    }

    const profile = await prisma.companyProfile.upsert({
      where: { shopId },
      update: {
        companyName: data.companyName.trim(),
        tagline: data.tagline?.trim() || null,
        email: data.email?.trim() || null,
        phone: data.phone?.trim() || null,
        address: data.address?.trim() || null,
        gstNumber: data.gstNumber?.trim() || null,
        logoUrl: data.logoUrl || null,
      },
      create: {
        companyName: data.companyName.trim(),
        tagline: data.tagline?.trim() || null,
        email: data.email?.trim() || null,
        phone: data.phone?.trim() || null,
        address: data.address?.trim() || null,
        gstNumber: data.gstNumber?.trim() || null,
        logoUrl: data.logoUrl || null,
        shopId,
      },
    });

    revalidatePath("/dashboard/profile");
    revalidatePath("/dashboard/invoices");
    revalidatePath("/dashboard");

    return { success: true, data: profile };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update profile" };
  }
}
