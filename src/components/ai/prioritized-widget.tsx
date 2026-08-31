"use client";

import React, { useState } from "react";
import { PrioritizedRecommendation } from "@/lib/ai-prioritizer";
import { toggleTaskCompletion } from "@/lib/actions/tasks";
import { Check, AlertTriangle, Clock, Building, IndianRupee } from "lucide-react";
import { useRouter } from "next/navigation";

export function PrioritizedWidget({
  recommendations: initialRecommendations,
}: {
  recommendations: PrioritizedRecommendation[];
}) {
  const router = useRouter();
  const [recommendations, setRecommendations] = useState(initialRecommendations);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const handleComplete = async (id: string) => {
    setCompletingId(id);
    await toggleTaskCompletion(id, true);
    setRecommendations((prev) => prev.filter((item) => item.id !== id));
    setCompletingId(null);
    router.refresh();
  };

  if (recommendations.length === 0) {
    return (
      <div className="py-8 text-center bg-slate-950/40 rounded-xl border border-slate-800/80 p-6">
        <Check className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
        <p className="text-sm font-semibold text-slate-200">All Urgent Actions Handled!</p>
        <p className="text-xs text-slate-400 mt-1">
          No critical overdue or high-risk deal tasks pending today.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {recommendations.map((item, index) => {
        const isCritical = item.urgencyLevel === "CRITICAL";

        return (
          <div
            key={item.id}
            className={`p-4 rounded-xl border transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              isCritical
                ? "bg-red-500/5 border-red-500/30 hover:border-red-500/50"
                : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                  isCritical
                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                    : "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30"
                }`}
              >
                #{index + 1}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-sm font-bold text-slate-100">{item.taskTitle}</h4>
                  <span
                    className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                      isCritical
                        ? "bg-red-500/20 text-red-400 border-red-500/30"
                        : "bg-indigo-500/20 text-indigo-400 border-indigo-500/30"
                    }`}
                  >
                    Score: {item.score}
                  </span>
                </div>

                <p className="text-xs text-slate-400 line-clamp-1">{item.taskDescription}</p>

                <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1 flex-wrap">
                  {item.clientName && (
                    <span className="flex items-center gap-1 text-slate-300">
                      <Building className="w-3 h-3 text-slate-400" />
                      {item.clientName} ({item.clientCompany || "Client"})
                    </span>
                  )}
                  {item.clientValue > 0 && (
                    <span className="flex items-center gap-0.5 text-emerald-400 font-semibold">
                      <IndianRupee className="w-3 h-3" />
                      {(item.clientValue || 0).toLocaleString("en-IN")}
                    </span>
                  )}
                  <span className="text-indigo-300 font-medium">💡 {item.reason}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleComplete(item.id)}
              disabled={completingId === item.id}
              className="py-2 px-3 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition shrink-0 cursor-pointer disabled:opacity-50"
            >
              {completingId === item.id ? (
                <span className="w-3.5 h-3.5 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              <span>Mark Done</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
