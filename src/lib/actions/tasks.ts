"use server";

import prisma from "@/lib/prisma";
import { TaskSchema, TaskFormValues } from "@/types/crm";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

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

export async function getTasks(filter?: "ALL" | "INCOMPLETE" | "COMPLETED" | "OVERDUE") {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const now = new Date();
    const whereClause: any = {};

    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    if (filter === "INCOMPLETE") {
      whereClause.isCompleted = false;
    } else if (filter === "COMPLETED") {
      whereClause.isCompleted = true;
    } else if (filter === "OVERDUE") {
      whereClause.isCompleted = false;
      whereClause.dueDate = { lt: now };
    }

    const tasks = await prisma.task.findMany({
      where: whereClause,
      include: {
        client: {
          select: { id: true, name: true, company: true },
        },
      },
      orderBy: { dueDate: "asc" },
    });

    return { success: true, data: tasks };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to fetch tasks" };
  }
}

export async function createTask(data: TaskFormValues) {
  try {
    const { shopId } = await getShopContext();
    const validated = TaskSchema.parse(data);
    const task = await prisma.task.create({
      data: {
        title: validated.title,
        description: validated.description,
        dueDate: new Date(validated.dueDate),
        priority: validated.priority,
        clientId: validated.clientId || null,
        shopId: shopId || undefined,
      },
    });

    revalidatePath("/dashboard/tasks");
    revalidatePath("/dashboard");
    return { success: true, data: task };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create task" };
  }
}

export async function toggleTaskCompletion(id: string, isCompleted: boolean) {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const whereClause: any = { id };
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    const task = await prisma.task.update({
      where: whereClause,
      data: { isCompleted },
    });

    revalidatePath("/dashboard/tasks");
    revalidatePath("/dashboard");
    return { success: true, data: task };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to toggle task" };
  }
}

export async function deleteTask(id: string) {
  try {
    const { shopId, isSuperAdmin } = await getShopContext();
    const whereClause: any = { id };
    if (!isSuperAdmin && shopId) {
      whereClause.shopId = shopId;
    }

    await prisma.task.delete({
      where: whereClause,
    });

    revalidatePath("/dashboard/tasks");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete task" };
  }
}
