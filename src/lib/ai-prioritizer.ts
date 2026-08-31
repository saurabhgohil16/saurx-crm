import prisma from "@/lib/prisma";

export interface PrioritizedRecommendation {
  id: string;
  taskTitle: string;
  taskDescription: string | null;
  dueDate: Date;
  priority: string;
  score: number;
  clientName: string | null;
  clientCompany: string | null;
  clientValue: number;
  clientStatus: string | null;
  reason: string;
  urgencyLevel: "CRITICAL" | "HIGH" | "MEDIUM";
}

export async function getSmartPrioritizedActions(): Promise<PrioritizedRecommendation[]> {
  try {
    const tasks = await prisma.task.findMany({
      where: { isCompleted: false },
      include: {
        client: true,
      },
    });

    const now = new Date();

    const scoredTasks = tasks.map((task) => {
      let score = 0;
      const reasons: string[] = [];

      const dueDate = new Date(task.dueDate);
      const isOverdue = dueDate < now;
      const hoursDiff = (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60);

      // 1. Overdue Factor
      if (isOverdue) {
        const daysOverdue = Math.max(1, Math.floor(Math.abs(hoursDiff) / 24));
        const overduePts = 35 + Math.min(25, daysOverdue * 10);
        score += overduePts;
        reasons.push(`Overdue by ${daysOverdue} day${daysOverdue > 1 ? "s" : ""}`);
      } else if (hoursDiff <= 24) {
        score += 25;
        reasons.push("Due within 24 hours");
      } else if (hoursDiff <= 48) {
        score += 15;
        reasons.push("Due in 2 days");
      }

      // 2. High-Value Repair Estimate Factor
      const clientVal = task.client?.value || 0;
      if (clientVal > 0) {
        const valuePts = Math.min(30, (clientVal / 5000) * 15);
        score += valuePts;
        if (clientVal >= 3000) {
          reasons.push(`High-value repair (₹${clientVal.toLocaleString("en-IN")})`);
        }
      }

      // 3. Refrigerator / Fridge Emergency Rule (+15 Points)
      const category = task.client?.category || "";
      if (/refrigerator|fridge/i.test(category)) {
        score += 15;
        reasons.push("Emergency Refrigerator repair (perishable risk)");
      }

      // 4. Pipeline Stage Urgency
      const status = task.client?.status;
      if (status === "Waiting for Parts / Repairing") {
        score += 20;
        reasons.push("Appliance is Waiting for Parts / Under Repair");
      } else if (status === "Estimate Given") {
        score += 15;
        reasons.push("Estimate Given & awaiting customer confirmation");
      } else if (status === "Inspection Scheduled") {
        score += 12;
        reasons.push("Inspection Scheduled");
      }

      // 5. Task Base Priority Level
      if (task.priority === "URGENT") {
        score += 20;
      } else if (task.priority === "HIGH") {
        score += 15;
      } else if (task.priority === "MEDIUM") {
        score += 10;
      }

      let urgencyLevel: "CRITICAL" | "HIGH" | "MEDIUM" = "MEDIUM";
      if (score >= 60 || isOverdue) {
        urgencyLevel = "CRITICAL";
      } else if (score >= 35) {
        urgencyLevel = "HIGH";
      }

      return {
        id: task.id,
        taskTitle: task.title,
        taskDescription: task.description,
        dueDate: task.dueDate,
        priority: task.priority,
        score: Math.round(score),
        clientName: task.client?.name || null,
        clientCompany: task.client?.company || null,
        clientValue: clientVal,
        clientStatus: status || null,
        reason: reasons.length > 0 ? reasons.join(" • ") : "Scheduled upcoming task",
        urgencyLevel,
      };
    });

    // Sort by score descending and return Top 3 recommendations
    return scoredTasks.sort((a, b) => b.score - a.score).slice(0, 3);
  } catch (error) {
    console.error("AI Prioritizer error:", error);
    return [];
  }
}
