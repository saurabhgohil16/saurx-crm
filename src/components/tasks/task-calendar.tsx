"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus, AlertCircle } from "lucide-react";

interface TaskCalendarProps {
  tasks: any[];
  onDateClick: (dateStr: string) => void;
  onEditTask?: (task: any) => void;
}

const PRIORITY_BADGES: Record<string, string> = {
  URGENT: "bg-red-500/20 text-red-400 border-red-500/30",
  HIGH: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  MEDIUM: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
  LOW: "bg-slate-800 text-slate-400 border-slate-700",
};

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function TaskCalendar({ tasks, onDateClick, onEditTask }: TaskCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0 - 11

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  const startDayOfWeek = firstDayOfMonth.getDay(); // 0 - 6
  const daysInMonth = lastDayOfMonth.getDate();

  const prevMonthLastDay = new Date(year, month, 0).getDate();

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Group tasks by "YYYY-MM-DD" string
  const tasksByDateMap: Record<string, any[]> = {};
  tasks.forEach((task) => {
    if (!task.dueDate) return;
    const d = new Date(task.dueDate);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    if (!tasksByDateMap[key]) {
      tasksByDateMap[key] = [];
    }
    tasksByDateMap[key].push(task);
  });

  const todayStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(new Date().getDate()).padStart(2, "0")}`;

  // Build grid calendar cells
  const calendarCells = [];

  // Previous month trailing days
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const dayNum = prevMonthLastDay - i;
    const prevDate = new Date(year, month - 1, dayNum);
    const dateStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(dayNum).padStart(2, "0")}`;
    calendarCells.push({
      dateStr,
      dayNum,
      isCurrentMonth: false,
      tasks: tasksByDateMap[dateStr] || [],
    });
  }

  // Current month days
  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(
      2,
      "0"
    )}`;
    calendarCells.push({
      dateStr,
      dayNum,
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
      tasks: tasksByDateMap[dateStr] || [],
    });
  }

  // Next month leading days to complete 35 or 42 grid cells
  const totalSlots = calendarCells.length > 35 ? 42 : 35;
  const remainingSlots = totalSlots - calendarCells.length;
  for (let dayNum = 1; dayNum <= remainingSlots; dayNum++) {
    const nextDate = new Date(year, month + 1, dayNum);
    const dateStr = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(dayNum).padStart(2, "0")}`;
    calendarCells.push({
      dateStr,
      dayNum,
      isCurrentMonth: false,
      tasks: tasksByDateMap[dateStr] || [],
    });
  }

  const monthLabel = currentDate.toLocaleString("en-IN", { month: "long", year: "numeric" });

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-xl backdrop-blur-md">
      {/* Calendar Header Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <CalendarIcon className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-bold text-slate-100">{monthLabel}</h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToday}
            className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition cursor-pointer"
          >
            Today
          </button>
          <button
            onClick={handlePrevMonth}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition cursor-pointer"
            title="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNextMonth}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition cursor-pointer"
            title="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Days of Week Header */}
      <div className="grid grid-cols-7 gap-1 md:gap-2 text-center text-xs uppercase font-semibold text-slate-400 mb-2">
        {DAYS_OF_WEEK.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Monthly CSS Grid */}
      <div className="grid grid-cols-7 gap-1 md:gap-2">
        {calendarCells.map((cell, idx) => (
          <div
            key={idx}
            onClick={() => onDateClick(cell.dateStr)}
            className={`min-h-[90px] md:min-h-[110px] p-1.5 md:p-2 rounded-xl border transition flex flex-col justify-between group cursor-pointer ${
              cell.isCurrentMonth
                ? cell.isToday
                  ? "bg-indigo-950/40 border-indigo-500/80 ring-1 ring-indigo-500/30"
                  : "bg-slate-950/60 border-slate-800/80 hover:border-indigo-500/50"
                : "bg-slate-950/20 border-slate-900 text-slate-600 opacity-60"
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center ${
                  cell.isToday
                    ? "bg-indigo-600 text-white"
                    : cell.isCurrentMonth
                    ? "text-slate-300"
                    : "text-slate-600"
                }`}
              >
                {cell.dayNum}
              </span>
              <span className="text-[10px] text-slate-500 opacity-0 group-hover:opacity-100 transition">
                + Add
              </span>
            </div>

            {/* Tasks List Badges */}
            <div className="mt-1 space-y-1 overflow-y-auto max-h-[65px] pr-0.5">
              {cell.tasks.map((task: any) => {
                const badgeStyle =
                  PRIORITY_BADGES[task.priority] || "bg-slate-800 text-slate-400 border-slate-700";

                return (
                  <div
                    key={task.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onEditTask) onEditTask(task);
                    }}
                    className={`p-1 rounded-lg text-[10px] font-semibold border truncate flex items-center justify-between gap-1 transition hover:scale-[1.02] cursor-pointer ${badgeStyle} ${
                      task.isCompleted ? "line-through opacity-50" : ""
                    }`}
                    title={`${task.title} (${task.client?.name || "No Client"})`}
                  >
                    <span className="truncate">{task.title}</span>
                    {task.client?.name && (
                      <span className="text-[9px] opacity-75 shrink-0 hidden md:inline">
                        • {task.client.name.split(" ")[0]}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
