"use client";

import React, { useState } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { updateClientStatus } from "@/lib/actions/clients";
import { Building, Phone, MapPin, Wrench, Receipt } from "lucide-react";

interface Stage {
  id: string;
  name: string;
  order: number;
  color: string;
  clients: any[];
  totalValue: number;
}

export function KanbanBoard({ initialStages }: { initialStages: Stage[] }) {
  const [stages, setStages] = useState<Stage[]>(initialStages);
  const [mobileStageFilter, setMobileStageFilter] = useState<string>("ALL");

  const handleStageMove = async (clientId: string, newStageName: string) => {
    let sourceStageName = "";
    let targetClient: any = null;

    stages.forEach((s) => {
      const found = s.clients.find((c) => c.id === clientId);
      if (found) {
        sourceStageName = s.name;
        targetClient = { ...found, status: newStageName };
      }
    });

    if (!sourceStageName || sourceStageName === newStageName || !targetClient) return;

    // Optimistic state update
    const newStages = stages.map((s) => {
      if (s.name === sourceStageName) {
        const filtered = s.clients.filter((c) => c.id !== clientId);
        return {
          ...s,
          clients: filtered,
          totalValue: filtered.reduce((sum, c) => sum + (c.value || 0), 0),
        };
      }
      if (s.name === newStageName) {
        const updated = [targetClient, ...s.clients];
        return {
          ...s,
          clients: updated,
          totalValue: updated.reduce((sum, c) => sum + (c.value || 0), 0),
        };
      }
      return s;
    });

    setStages(newStages);
    await updateClientStatus(clientId, newStageName);
  };

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const sourceStage = stages.find((s) => s.name === source.droppableId);
    const destStage = stages.find((s) => s.name === destination.droppableId);

    if (!sourceStage || !destStage) return;

    // Optimistic UI Update
    const sourceClients = [...sourceStage.clients];
    const destClients =
      source.droppableId === destination.droppableId
        ? sourceClients
        : [...destStage.clients];

    const [draggedClient] = sourceClients.splice(source.index, 1);
    draggedClient.status = destStage.name;
    destClients.splice(destination.index, 0, draggedClient);

    const newStages = stages.map((s) => {
      if (s.name === sourceStage.name && s.name === destStage.name) {
        return {
          ...s,
          clients: destClients,
          totalValue: destClients.reduce((sum, c) => sum + (c.value || 0), 0),
        };
      }
      if (s.name === sourceStage.name) {
        return {
          ...s,
          clients: sourceClients,
          totalValue: sourceClients.reduce((sum, c) => sum + (c.value || 0), 0),
        };
      }
      if (s.name === destStage.name) {
        return {
          ...s,
          clients: destClients,
          totalValue: destClients.reduce((sum, c) => sum + (c.value || 0), 0),
        };
      }
      return s;
    });

    setStages(newStages);

    // Call Server Action (Triggers auto-bill creation if status becomes Repaired)
    await updateClientStatus(draggableId, destStage.name);
  };

  const filteredStages =
    mobileStageFilter === "ALL"
      ? stages
      : stages.filter((s) => s.name === mobileStageFilter);

  return (
    <div className="space-y-4">
      {/* Mobile Stage Selector Bar (< 768px) */}
      <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-3 border-b border-slate-800">
        <button
          onClick={() => setMobileStageFilter("ALL")}
          className={`py-2 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
            mobileStageFilter === "ALL"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
              : "bg-slate-900 text-slate-400 border border-slate-800"
          }`}
        >
          All Stages
        </button>
        {stages.map((stage) => {
          const isActive = mobileStageFilter === stage.name;
          return (
            <button
              key={stage.name}
              onClick={() => setMobileStageFilter(stage.name)}
              className={`py-2 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-2 cursor-pointer ${
                isActive
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "bg-slate-900 text-slate-400 border border-slate-800"
              }`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: stage.color }}
              />
              <span>{stage.name}</span>
              <span className="text-[10px] bg-slate-950/60 px-2 py-0.5 rounded-full border border-white/10 font-bold">
                {stage.clients.length}
              </span>
            </button>
          );
        })}
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pb-6">
          {filteredStages.map((stage) => (
            <div
              key={stage.name}
              className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 flex flex-col h-[75vh] shadow-xl"
            >
              {/* Stage Header */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/80 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: stage.color }}
                  />
                  <h3 className="text-sm font-bold text-slate-100 truncate">{stage.name}</h3>
                </div>
                <span className="text-xs font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700 shrink-0">
                  {stage.clients.length}
                </span>
              </div>

              {/* Total Stage Value */}
              <div className="mb-3 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/60 text-xs flex items-center justify-between min-w-0">
                <span className="text-slate-500 text-[10px] uppercase font-semibold">
                  Stage Estimate
                </span>
                <span className="text-xs font-extrabold text-slate-100 truncate">
                  ₹{(stage.totalValue || 0).toLocaleString("en-IN")}
                </span>
              </div>

              {/* Droppable Column */}
              <Droppable droppableId={stage.name}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 space-y-3 overflow-y-auto pr-1 transition-colors rounded-xl p-1 ${
                      snapshot.isDraggingOver ? "bg-indigo-950/20" : ""
                    }`}
                  >
                    {stage.clients.map((client, index) => (
                      <Draggable key={client.id} draggableId={client.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`p-4 rounded-2xl border bg-slate-950/90 text-slate-200 transition shadow-md overflow-hidden hover:border-indigo-500/50 cursor-grab active:cursor-grabbing space-y-3 ${
                              snapshot.isDragging
                                ? "border-indigo-500 shadow-2xl ring-2 ring-indigo-500/20 rotate-1"
                                : "border-slate-800"
                            }`}
                          >
                            {/* Card Top Header */}
                            <div className="flex items-start justify-between gap-2 min-w-0">
                              <div className="flex items-center gap-1.5 min-w-0">
                                {client.callNumber && (
                                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shrink-0 font-mono">
                                    #{client.callNumber}
                                  </span>
                                )}
                                <h4 className="text-sm font-bold text-slate-100 leading-snug truncate min-w-0">
                                  {client.name}
                                </h4>
                              </div>
                              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 shrink-0">
                                ₹{(client.value || 0).toLocaleString("en-IN")}
                              </span>
                            </div>

                            {/* Appliance & Customer Contact Details */}
                            <div className="space-y-1 text-xs text-slate-400 min-w-0">
                              {client.category && (
                                <span className="inline-block px-2 py-0.5 text-[10px] font-semibold bg-slate-900 text-indigo-300 border border-slate-800 rounded-md truncate max-w-full">
                                  {client.category}
                                </span>
                              )}

                              {client.partsUsed && (
                                <p className="text-[11px] text-slate-300 flex items-center gap-1.5 pt-0.5 truncate">
                                  <Wrench className="w-3 h-3 text-indigo-400 shrink-0" />
                                  <span className="truncate">{client.partsUsed}</span>
                                </p>
                              )}

                              {client.phone && (
                                <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                                  <Phone className="w-3 h-3 text-emerald-400 shrink-0" />
                                  <span>{client.phone}</span>
                                </p>
                              )}
                            </div>

                            {/* Mobile & Touch Touch-friendly Stage Changer */}
                            <div className="pt-2 border-t border-slate-900 flex items-center justify-between text-[11px] text-slate-400 gap-2">
                              <span className="text-[10px] text-slate-500 font-semibold uppercase shrink-0">
                                Stage:
                              </span>
                              <select
                                value={client.status}
                                onChange={(e) => handleStageMove(client.id, e.target.value)}
                                className="text-[10px] font-bold bg-slate-900 border border-slate-800 text-indigo-300 rounded-lg px-2 py-1 outline-none cursor-pointer hover:border-indigo-500/50 transition truncate max-w-[140px]"
                              >
                                {stages.map((s) => (
                                  <option
                                    key={s.name}
                                    value={s.name}
                                    className="bg-slate-900 text-slate-200"
                                  >
                                    Move to: {s.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
