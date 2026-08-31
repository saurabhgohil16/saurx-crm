"use client";

import React, { useState } from "react";
import { toggleTaskCompletion, deleteTask } from "@/lib/actions/tasks";
import {
  CheckSquare,
  Square,
  Trash2,
  Building,
  Calendar,
  AlertTriangle,
  Clock,
  Check,
} from "lucide-react";
import { useRouter } from "next/navigation";

const PRIORITY_BADGES: Record<string, string> = {
  URGENT: "bg-red-500/10 text-red-400 border-red-500/30",
  HIGH: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  MEDIUM: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
  LOW: "bg-slate-800 text-slate-400 border-slate-700",
};

export function TaskList({ tasks }: { tasks: any[] }) {
  const router = useRouter();
  const [loadingIds, setLoadingIds] = useState<Record<string, boolean>>({});

  const handleToggle = async (id: string, currentStatus: boolean) => {
    setLoadingIds((prev) => ({ ...prev, [id]: true }));
    await toggleTaskCompletion(id, !currentStatus);
    setLoadingIds((prev) => ({ ...prev, [id]: false }));
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this task?")) {
      await deleteTask(id);
      router.refresh();
    }
  };

  if (tasks.length === 0) {
    return (
      <div className="py-16 text-center bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
        <CheckSquare className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <p className="text-base font-bold text-slate-200">No Tasks Found</p>
        <p className="text-xs text-slate-400 mt-1">
          No tasks match the selected filter. Click "Add Task" to create a reminder.
        </p>
      </div>
    );
  }

  const now = new Date();

  return (
    <div className="space-y-3">
      {tasks.map((task) => {
        const dueDate = new Date(task.dueDate);
        const isOverdue = !task.isCompleted && dueDate < now;
        const priorityBadge =
          PRIORITY_BADGES[task.priority] || "bg-slate-800 text-slate-400 border-slate-700";

        return (
          <div
            key={task.id}
            className={`p-4 rounded-2xl border transition-all duration-200 flex items-start justify-between gap-4 group overflow-hidden ${
              task.isCompleted
                ? "bg-slate-950/40 border-slate-800/60 opacity-60"
                : isOverdue
                ? "bg-red-500/5 border-red-500/30"
                : "bg-slate-900/90 border-slate-800 hover:border-slate-700"
            }`}
          >
            <div className="flex items-start gap-3 md:gap-4 flex-1 min-w-0">
              <button
                onClick={() => handleToggle(task.id, task.isCompleted)}
                disabled={loadingIds[task.id]}
                className="mt-0.5 text-slate-400 hover:text-indigo-400 transition cursor-pointer shrink-0"
              >
                {task.isCompleted ? (
                  <div className="w-5 h-5 rounded-md bg-indigo-600 text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                ) : (
                  <Square className="w-5 h-5" />
                )}
              </button>

              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <h4
                    className={`text-sm font-bold truncate ${
                      task.isCompleted ? "line-through text-slate-500" : "text-slate-100"
                    }`}
                  >
                    {task.title}
                  </h4>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase shrink-0 ${priorityBadge}`}
                  >
                    {task.priority}
                  </span>

                  {isOverdue && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1 shrink-0">
                      <AlertTriangle className="w-3 h-3" /> OVERDUE
                    </span>
                  )}
                </div>

                {task.description && (
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 break-words">
                    {task.description}
                  </p>
                )}

                <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-1.5 flex-wrap min-w-0">
                  <span className="flex items-center gap-1 shrink-0">
                    <Calendar className="w-3 h-3 text-slate-500" />
                    Due: {dueDate.toLocaleDateString("en-IN")}
                  </span>

                  {task.client && (
                    <span className="flex items-center gap-1 text-slate-300 font-semibold truncate min-w-0">
                      <Building className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{task.client.name} ({task.client.company || "General"})</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => handleDelete(task.id)}
              className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-slate-800 transition opacity-0 group-hover:opacity-100 cursor-pointer shrink-0"
              title="Delete Task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
