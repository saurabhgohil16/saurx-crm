export const dynamic = 'force-dynamic';
export const revalidate = 0;

import React from "react";
import { getPipelineData } from "@/lib/actions/pipeline";
import { KanbanBoard } from "@/components/pipeline/kanban-board";
import { Kanban, Sparkles } from "lucide-react";



export default async function PipelinePage() {
  const res = await getPipelineData();
  const stages = res.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
            <Kanban className="w-6 h-6 text-indigo-400" /> Service Board
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Drag and drop customer appliance repair requests across active service stages.
          </p>
        </div>
      </div>

      <KanbanBoard initialStages={stages} />
    </div>
  );
}
