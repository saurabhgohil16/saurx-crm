"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export interface DashboardMetricsData {
  totalPendingRepairs: number;
  todaysVisits: number;
  repairedCount: number;
  totalCustomers: number;
  monthlyRevenue: number;
}

export async function getDashboardMetrics(): Promise<{
  success: boolean;
  data?: DashboardMetricsData;
  error?: string;
}> {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (!session.user?.shopId && session.user?.role !== "SUPERADMIN")) {
      const err = new Error("Unauthorized / Session Expired");
      console.error("[Data Fetch Error] shopId missing or DB query failed:", err.message);
      return { success: false, error: err.message };
    }

    const shopId = session.user.shopId || null;
    const isSuperAdmin = session.user.role === "SUPERADMIN";

    const shopFilter = !isSuperAdmin && shopId ? { shopId } : {};

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const [
      pendingRepairsCount,
      todaysVisitsCount,
      repairedCount,
      totalCustomersCount,
      allInvoices,
    ] = await Promise.all([
      // 1. Pending Repairs (New Enquiry or Waiting for Parts)
      prisma.client.count({
        where: {
          ...shopFilter,
          status: {
            in: ["New Enquiry", "Waiting for Parts"],
          },
        },
      }),
      // 2. Today's Service Visits
      prisma.client.count({
        where: {
          ...shopFilter,
          serviceDate: {
            gte: startOfToday,
            lte: endOfToday,
          },
        },
      }),
      // 3. Successfully Repaired Jobs
      prisma.client.count({
        where: {
          ...shopFilter,
          status: "Repaired",
        },
      }),
      // 4. Total Customer Tickets
      prisma.client.count({
        where: shopFilter,
      }),
      // 5. Total Billed Service Revenue
      prisma.invoice.findMany({
        where: shopFilter,
        select: { amount: true },
      }),
    ]);

    const monthlyRevenue = allInvoices.reduce((sum, inv) => sum + (inv.amount || 0), 0);

    return {
      success: true,
      data: {
        totalPendingRepairs: pendingRepairsCount,
        todaysVisits: todaysVisitsCount,
        repairedCount,
        totalCustomers: totalCustomersCount,
        monthlyRevenue,
      },
    };
  } catch (error: any) {
    console.error("Error fetching dashboard metrics:", error);
    return {
      success: false,
      error: "Failed to fetch dashboard metrics",
    };
  }
}
