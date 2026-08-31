"use server";

import prisma from "@/lib/prisma";
import { TaskSchema, TaskFormValues } from "@/types/crm";
import { revalidatePath } from "next/cache";

export async function getTasks(filter?: "ALL" | "INCOMPLETE" | "COMPLETED" | "OVERDUE") {
  try {
    const now = new Date();
    const whereClause: any = {};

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
    const validated = TaskSchema.parse(data);
    const task = await prisma.task.create({
      data: {
        title: validated.title,
        description: validated.description,
        dueDate: new Date(validated.dueDate),
        priority: validated.priority,
        clientId: validated.clientId || null,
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
    const task = await prisma.task.update({
      where: { id },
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
    await prisma.task.delete({
      where: { id },
    });

    revalidatePath("/dashboard/tasks");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete task" };
  }
}
