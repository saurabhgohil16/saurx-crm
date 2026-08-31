"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

async function getShopContext() {
  const session = await getServerSession(authOptions);
  return {
    shopId: session?.user?.shopId || null,
    isSuperAdmin: session?.user?.role === "SUPERADMIN",
  };
}

export async function getPipelineData() {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const whereClause: any = {};
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    const stages = await prisma.pipelineStage.findMany({
      where: whereClause,
      orderBy: { order: "asc" },
    });

    const clients = await prisma.client.findMany({
      where: whereClause,
      include: {
        tasks: { where: { isCompleted: false } },
      },
    });

    // Group clients by stage
    const pipeline = stages.map((stage) => {
      const stageClients = clients.filter((c) => c.status === stage.name);
      const totalValue = stageClients.reduce((acc, curr) => acc + (curr.value || 0), 0);
      return {
        ...stage,
        clients: stageClients,
        totalValue,
      };
    });

    return { success: true, data: pipeline, stages, clients };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to fetch pipeline data" };
  }
}
